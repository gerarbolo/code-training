// Contrôles d'accessibilité (F-041, M5.3) qui se vérifient sans navigateur : chaque écran donne
// son titre à l'onglet, et les panneaux bleu nuit gardent un contour clavier visible.
// Le reste (contrastes, parcours au clavier, lecteur d'écran) s'essaie dans le navigateur :
// voir Docs/MILESTONES.md, M5.3. Appelé par tools/check.mjs, qui fournit la fonction `check`.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Chaque fichier de src/pages/ appelle usePageTitle ; le titre suit le format prévu. */
export function checkPageTitles({ texts }, check, root) {
  const pagesFolder = join(root, 'src/pages')
  const pages = readdirSync(pagesFolder).filter((file) => file.endsWith('.tsx'))
  const withoutTitle = pages.filter(
    (file) => !readFileSync(join(pagesFolder, file), 'utf8').includes('usePageTitle('),
  )
  withoutTitle.forEach((file) => console.log(`         sans titre d’onglet : ${file}`))
  check(
    withoutTitle.length === 0 &&
      texts.texts.pageTitle(null) === 'Code Training' &&
      texts.texts.pageTitle('Séries') === 'Séries · Code Training',
    `accessibilité : les ${pages.length} écrans donnent leur titre à l’onglet (« Séries · Code Training »)`,
  )
}

/**
 * Le contour clavier est bleu nuit, comme le fond des panneaux bleus : dans ces panneaux, il doit
 * passer au blanc, sinon il est invisible en mode clair (contraste 1:1). Ce réglage est porté par
 * la classe commune .navy-panel de global.css (audit n°04, DUP-02), que les deux panneaux utilisent.
 */
export function checkPanelFocus(check, root) {
  const css = readFileSync(join(root, 'src/styles/global.css'), 'utf8')
  const navyPanelRule = css.match(/\.navy-panel \{([^}]*)\}/)?.[1] ?? ''
  const panels = ['InfoPanel', 'RememberPanel']
  const missing = panels.filter(
    (name) =>
      !readFileSync(join(root, `src/components/${name}.tsx`), 'utf8').includes('navy-panel'),
  )
  check(
    navyPanelRule.includes('--color-focus: var(--color-panel-text);') && missing.length === 0,
    `accessibilité : contour clavier blanc dans les panneaux bleus (${panels.join(', ')})`,
  )
}
