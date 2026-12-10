// Fabrique les icônes de l'app installée (M5.2) à partir des dessins de tools/icons/ :
// images PNG aux tailles demandées par les téléphones, plus une copie du SVG (icône d'onglet).
// macOS uniquement (AppKit sait lire le SVG). Lancer depuis App/ : swift tools/make_icons.swift

import AppKit

let sourceFolder = "tools/icons"
let outputFolder = "public/icons"

// (dessin source, fichier produit, taille en pixels)
let pngIcons: [(source: String, output: String, size: Int)] = [
  ("icon.svg", "icon-192.png", 192),  // Android, écran d'accueil
  ("icon.svg", "icon-512.png", 512),  // Android, écran de démarrage
  ("maskable.svg", "maskable-512.png", 512),  // Android, icône découpée en rond ou en goutte
  ("apple-touch-icon.svg", "apple-touch-icon.png", 180),  // iPhone et iPad
]

/** Dessine le SVG `source` dans une image carrée de `size` pixels et l'enregistre en PNG. */
func renderPng(source: String, output: String, size: Int) throws {
  guard let image = NSImage(contentsOfFile: "\(sourceFolder)/\(source)") else {
    throw NSError(domain: "make_icons", code: 1, userInfo: [NSLocalizedDescriptionKey: "illisible : \(source)"])
  }
  // Image vide et transparente, puis dessin du SVG à la taille voulue (net, pas agrandi)
  let bitmap = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8,
    samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
    bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
  image.draw(in: NSRect(x: 0, y: 0, width: size, height: size))
  NSGraphicsContext.restoreGraphicsState()
  let png = bitmap.representation(using: .png, properties: [:])!
  try png.write(to: URL(fileURLWithPath: "\(outputFolder)/\(output)"))
  print("\(output) (\(size) × \(size))")
}

try FileManager.default.createDirectory(atPath: outputFolder, withIntermediateDirectories: true)
for icon in pngIcons {
  try renderPng(source: icon.source, output: icon.output, size: icon.size)
}
// Icône d'onglet du navigateur : le SVG tel quel, net à toutes les tailles
let svgCopy = "\(outputFolder)/icon.svg"
try? FileManager.default.removeItem(atPath: svgCopy)
try FileManager.default.copyItem(atPath: "\(sourceFolder)/icon.svg", toPath: svgCopy)
print("icon.svg (copie)")
