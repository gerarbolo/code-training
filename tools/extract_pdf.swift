// Extrait le texte du PDF source, page par page, avec PDFKit (inclus dans macOS).
// Usage : swift tools/extract_pdf.swift <fichier.pdf> <sortie.txt>
//
// Le texte brut de PDFKit mélange parfois l'ordre des lignes (ex. Série 80,
// corrigé 14). On récupère donc chaque ligne avec sa position et on les trie
// visuellement : de haut en bas, puis de gauche à droite.
// Format de sortie :
//   === PAGE n ===
//   <y> <x> | <texte de la ligne>
// (y = distance depuis le bas de la page, en points ; x = marge gauche)
import Foundation
import PDFKit

let args = CommandLine.arguments
guard args.count == 3 else {
    print("Usage : swift extract_pdf.swift <fichier.pdf> <sortie.txt>")
    exit(1)
}
guard let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
    print("Impossible d'ouvrir le PDF : \(args[1])")
    exit(1)
}

var out = ""
for i in 0..<doc.pageCount {
    guard let page = doc.page(at: i),
          let selection = page.selection(for: page.bounds(for: .mediaBox)) else { continue }
    var lines: [(y: CGFloat, x: CGFloat, text: String)] = []
    for line in selection.selectionsByLine() {
        let b = line.bounds(for: page)
        let text = (line.string ?? "").trimmingCharacters(in: .whitespaces)
        if !text.isEmpty { lines.append((b.minY, b.minX, text)) }
    }
    // Deux morceaux à moins de 2 pt de hauteur l'un de l'autre sont sur la même ligne.
    lines.sort { abs($0.y - $1.y) > 2 ? $0.y > $1.y : $0.x < $1.x }
    out += "=== PAGE \(i + 1) ===\n"
    for l in lines { out += String(format: "%.1f %.1f | ", l.y, l.x) + l.text + "\n" }
}
try out.write(toFile: args[2], atomically: true, encoding: .utf8)
print("\(doc.pageCount) pages extraites vers \(args[2])")
