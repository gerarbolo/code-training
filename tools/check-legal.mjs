// Contrôles des textes légaux (F-044, M6.2) : Mentions légales et Confidentialité sont joignables
// depuis Réglages, leurs liens mènent à un site https ou à un écran qui existe, leur typographie
// est française, et l'app demande aux moteurs de recherche de ne pas l'afficher (choix du
// 2026-12-10). Appelé par tools/check.mjs, qui fournit la fonction `check`.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Tous les textes d'une liste de parties (titres, paragraphes, puces, libellés de lien). */
function collectStrings(sections) {
  return sections.flatMap((section) => [
    section.title,
    ...section.content.flat(),
    ...(section.link ? [section.link.label] : []),
  ])
}

/**
 * Chaque partie a un titre et du contenu ; chaque lien va vers un site https ou vers un écran
 * déclaré dans App.tsx ; espace insécable avant « : ; ! ? » et dans les guillemets.
 */
export function checkLegalTexts({ texts }, check, root) {
  const legal = texts.texts.legal
  const sections = [...legal.noticeSections, ...legal.privacySections]
  const appRoutes = readFileSync(join(root, 'src/App.tsx'), 'utf8')
  const badLinks = sections
    .filter((section) => section.link)
    .map((section) => section.link.href)
    .filter((href) => !href.startsWith('https://') && !appRoutes.includes(`path="${href}"`))
  const strings = [...collectStrings(sections), legal.updated, legal.contactText]
  // Une espace ordinaire (ou aucune) avant la ponctuation haute, ou autour des guillemets
  const badSpacing = strings.filter((text) => /(^|[^ ])[;:!?»]|«[^ ]/.test(text))
  badLinks.forEach((href) => console.log(`         lien sans destination : ${href}`))
  badSpacing.forEach((text) => console.log(`         espace à revoir : ${text.slice(0, 60)}`))
  check(
    sections.every((section) => section.title && section.content.length > 0) &&
      badLinks.length === 0 &&
      badSpacing.length === 0,
    `textes légaux : ${sections.length} parties, liens vers https ou un écran de l’app, espaces insécables`,
  )
}

/** Les deux écrans ont leur adresse, Réglages y mène, et index.html contient « noindex ». */
export function checkLegalAccess(check, root) {
  const appRoutes = readFileSync(join(root, 'src/App.tsx'), 'utf8')
  const settings = readFileSync(join(root, 'src/pages/SettingsPage.tsx'), 'utf8')
  const indexHtml = readFileSync(join(root, 'index.html'), 'utf8')
  const paths = ['/mentions-legales', '/confidentialite']
  check(
    paths.every((path) => appRoutes.includes(`path="${path}"`)) &&
      paths.every((path) => settings.includes(`to="${path}"`)) &&
      indexHtml.includes('<meta name="robots" content="noindex" />'),
    'textes légaux : Mentions légales et Confidentialité ouverts depuis Réglages ; app cachée des moteurs de recherche',
  )
}
