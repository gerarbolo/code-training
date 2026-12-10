// Découpe les dessins de panneaux du PDF source en images PNG transparentes.
// Usage : swift tools/crop_signs.swift <fichier.pdf> <questions.json> <dossier de sortie>
//
// Pour chaque question marquée needsImage = "panneau", parse.mjs a noté la page et
// la zone verticale du dessin : entre la ligne de l'énoncé (pdf.top) et la
// première option (pdf.bottom). On rend cette bande à 4× (net sur mobile), avec un
// fond transparent, puis on retire les marges vides autour du dessin.
import AppKit
import Foundation
import PDFKit

let args = CommandLine.arguments
guard args.count == 4 else {
    print("Usage : swift crop_signs.swift <fichier.pdf> <questions.json> <dossier>")
    exit(1)
}
guard let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
    print("Impossible d'ouvrir le PDF : \(args[1])"); exit(1)
}
let data = try Data(contentsOf: URL(fileURLWithPath: args[2]))
guard let questions = try JSONSerialization.jsonObject(with: data) as? [[String: Any]] else {
    print("questions.json illisible"); exit(1)
}
let outDir = URL(fileURLWithPath: args[3])
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

let scale: CGFloat = 4          // résolution : 4 pixels par point PDF
let optionLineHeight: CGFloat = 11 // hauteur d'une ligne d'option, à exclure du bas
let padding = 8                  // marge transparente gardée autour du dessin (pixels)

/// Rend une zone de page dans un bitmap RGBA transparent.
func render(page: PDFPage, rect: CGRect) -> CGImage? {
    let w = Int(rect.width * scale), h = Int(rect.height * scale)
    guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
                              space: CGColorSpace(name: CGColorSpace.sRGB)!,
                              bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }
    ctx.clear(CGRect(x: 0, y: 0, width: w, height: h))
    ctx.scaleBy(x: scale, y: scale)
    ctx.translateBy(x: -rect.minX, y: -rect.minY)
    page.draw(with: .mediaBox, to: ctx)
    return ctx.makeImage()
}

/// Rogne l'image au plus petit rectangle contenant des pixels visibles.
func trim(_ image: CGImage) -> CGImage? {
    let w = image.width, h = image.height
    guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                              space: CGColorSpace(name: CGColorSpace.sRGB)!,
                              bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue),
          let buf = ctx.data?.assumingMemoryBound(to: UInt8.self) else { return nil }
    ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
    var minX = w, minY = h, maxX = -1, maxY = -1
    for y in 0..<h { for x in 0..<w where buf[(y * w + x) * 4 + 3] > 8 {
        minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
    } }
    guard maxX >= 0 else { return nil }
    let r = CGRect(x: max(0, minX - padding), y: max(0, minY - padding),
                   width: min(w, maxX + padding + 1) - max(0, minX - padding),
                   height: min(h, maxY + padding + 1) - max(0, minY - padding))
    return image.cropping(to: r)
}

var done = 0
for q in questions {
    guard q["needsImage"] as? String == "panneau",
          let id = q["id"] as? String,
          let pdf = q["pdf"] as? [String: Any],
          let pageNo = pdf["page"] as? Int,
          let top = pdf["top"] as? Double, let bottom = pdf["bottom"] as? Double,
          let page = doc.page(at: pageNo - 1) else { continue }
    let media = page.bounds(for: .mediaBox)
    let rect = CGRect(x: media.minX, y: CGFloat(bottom) + optionLineHeight,
                      width: media.width, height: CGFloat(top - bottom) - optionLineHeight - 1)
    guard rect.height > 5, let raw = render(page: page, rect: rect), let img = trim(raw) else {
        print("⚠️  \(id) : aucun dessin trouvé (page \(pageNo))"); continue
    }
    let rep = NSBitmapImageRep(cgImage: img)
    let file = outDir.appendingPathComponent("\(id).png")
    try rep.representation(using: .png, properties: [:])!.write(to: file)
    print("\(id) : page \(pageNo), \(img.width)×\(img.height) px")
    done += 1
}
print("\(done) panneaux découpés dans \(outDir.path)")
