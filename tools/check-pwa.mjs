// Contrôles de l'app installable et hors ligne (F-037, F-038, M5.2). On construit l'app dans un
// dossier temporaire (comme `npm run build`), puis on lit ce que le service worker garde sur le
// téléphone et la fiche d'identité de l'app (manifest).
// Appelé par tools/check.mjs, qui fournit la fonction `check`.

import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { build, resolveConfig } from 'vite'

/** Tous les fichiers d'un dossier et de ses sous-dossiers, en chemins relatifs (« assets/x.js »). */
function listFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
}

/** Largeur et hauteur d'une image PNG, lues dans son en-tête (octets 16 à 23). */
function readPngSize(path) {
  const bytes = readFileSync(path)
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`
}

/** Construit l'app dans un dossier temporaire ; renvoie ce dossier (à effacer ensuite). */
async function buildApp(root) {
  const outDir = mkdtempSync(join(tmpdir(), 'code-training-pwa-'))
  // Mode « production » imposé : check.mjs a déjà lancé Vite en mode développement, et le
  // service worker serait alors écrit autrement (non compacté)
  await build({
    root,
    mode: 'production',
    logLevel: 'silent',
    build: { outDir, emptyOutDir: true },
  })
  return outDir
}

/**
 * Hors ligne : tout fichier construit est gardé par le service worker, sauf le service worker
 * lui-même et les polices .woff (doublons des .woff2, jamais demandées par les navigateurs
 * récents). Une nouvelle version attend la fermeture de l'app (pas de reprise forcée).
 */
function checkPrecache(outDir, check) {
  const serviceWorker = readFileSync(join(outDir, 'sw.js'), 'utf8')
  // Entrées de la forme {url:"images/x.png",revision:"…"} (guillemets autour des noms tolérés)
  const entries = serviceWorker.matchAll(/"?url"?:\s*"([^"]+)",\s*"?revision"?:/g)
  const precached = [...entries].map((match) => match[1])
  const isServiceWorkerFile = (file) => file === 'sw.js' || /^workbox-.*\.js$/.test(file)
  const missing = listFiles(outDir).filter(
    (file) => !isServiceWorkerFile(file) && !file.endsWith('.woff') && !precached.includes(file),
  )
  const images = precached.filter((file) => file.startsWith('images/'))
  missing.slice(0, 5).forEach((file) => console.log(`         pas gardé hors ligne : ${file}`))
  check(
    missing.length === 0 &&
      new Set(precached).size === precached.length &&
      precached.includes('index.html') &&
      images.length === 39 &&
      precached.some((file) => file.endsWith('.woff2')),
    `hors ligne : les ${precached.length} fichiers de l’app sont gardés sur l’appareil (code et questions, ${images.length} images, polices), sans doublon`,
  )
  check(
    serviceWorker.includes('NavigationRoute') &&
      (serviceWorker.match(/skipWaiting/g) ?? []).length === 1 &&
      serviceWorker.includes('SKIP_WAITING') &&
      !serviceWorker.includes('clientsClaim'),
    'hors ligne : toutes les adresses de l’app s’ouvrent sans réseau ; une mise à jour attend la fermeture de l’app',
  )
}

/** Fiche d'identité : nom, langue, plein écran, icônes présentes à la bonne taille. */
function checkManifest(outDir, check) {
  const manifest = JSON.parse(readFileSync(join(outDir, 'manifest.webmanifest'), 'utf8'))
  const iconsOk = manifest.icons.every((icon) => readPngSize(join(outDir, icon.src)) === icon.sizes)
  const html = readFileSync(join(outDir, 'index.html'), 'utf8')
  // Dossier de publication (ex. /code-training/ sur GitHub Pages) : toutes les adresses de la
  // page doivent y commencer, sinon le navigateur irait chercher les fichiers hors de l'app
  const scope = manifest.scope
  const pageUrls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1])
  const appleHref = html.match(/rel="apple-touch-icon" href="([^"]+)"/)?.[1] ?? ''
  const appleIcon = appleHref.startsWith(scope) ? appleHref.slice(scope.length) : undefined
  check(
    manifest.name === 'Code Training' &&
      manifest.lang === 'fr' &&
      manifest.display === 'standalone' &&
      iconsOk &&
      manifest.icons.some((icon) => icon.purpose === 'maskable' && icon.sizes === '512x512') &&
      appleIcon !== undefined &&
      readPngSize(join(outDir, appleIcon)) === '180x180' &&
      pageUrls.length > 0 &&
      pageUrls.every((url) => url.startsWith(scope)) &&
      manifest.start_url === '.' &&
      html.includes('rel="manifest"') &&
      html.includes('registerSW.js'),
    `installation : manifest en français, plein écran, icônes 192, 512 et « adaptable » à la bonne taille, icône iPhone 180 px ; tout sous ${scope}`,
  )
}

/**
 * Dossier de l'app selon la commande (K-017) : la version construite et sa prévisualisation
 * (`npm run preview`) sont sous /code-training/, comme sur GitHub Pages ; `npm run dev` reste à
 * la racine. Si la prévisualisation l'oubliait, elle afficherait une page blanche.
 */
async function checkPublishedBase(check, root) {
  const builtBase = (await resolveConfig({ root }, 'build', 'production')).base
  const previewBase = (await resolveConfig({ root }, 'serve', 'production', 'production', true))
    .base
  const devBase = (await resolveConfig({ root }, 'serve', 'development')).base
  check(
    builtBase === '/code-training/' && previewBase === builtBase && devBase === '/',
    `adresse : ${builtBase} pour la version en ligne et npm run preview, racine pour npm run dev`,
  )
}

/** Construit l'app puis lance les contrôles ; le dossier temporaire est toujours effacé. */
export async function checkInstallableApp(check, root) {
  await checkPublishedBase(check, root)
  const outDir = await buildApp(root)
  try {
    checkPrecache(outDir, check)
    checkManifest(outDir, check)
  } finally {
    rmSync(outDir, { recursive: true, force: true })
  }
}
