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
 * Le contour clavier est bleu nuit, comme le fond des panneaux bleus : dans ces panneaux,
 * il doit passer au blanc, sinon il est invisible en mode clair (contraste 1:1).
 */
export function checkPanelFocus(check, root) {
  const panels = ['InfoPanel', 'RememberPanel']
  const missing = panels.filter(
    (name) =>
      !readFileSync(join(root, `src/components/${name}.module.css`), 'utf8').includes(
        '--color-focus: var(--color-panel-text);',
      ),
  )
  check(
    missing.length === 0,
    `accessibilité : contour clavier blanc dans les panneaux bleus (${panels.join(', ')})`,
  )
}
