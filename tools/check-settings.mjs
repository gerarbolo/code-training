// Contrôles des Réglages (F-039, F-040, F-042, M5.1) : lecture des choix enregistrés, thème
// affiché en mode automatique, et accord entre le petit script de index.html (appliqué avant le
// premier affichage) et src/lib/appearance.ts (appliqué ensuite par l'app).
// Appelé par tools/check.mjs, qui fournit les modules de l'app et la fonction `check`.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Valeur enregistrée → choix lu ; une valeur inconnue ou absente donne le choix par défaut. */
export function checkSettingsParsing({ appearance }, check) {
  const themesOk =
    appearance.THEME_CHOICES.every((choice) => appearance.parseThemeChoice(choice) === choice) &&
    appearance.parseThemeChoice(null) === 'auto' &&
    appearance.parseThemeChoice('violet') === 'auto'
  const sizesOk =
    appearance.TEXT_SIZES.every((size) => appearance.parseTextSize(size) === size) &&
    appearance.parseTextSize(null) === 'normal' &&
    appearance.parseTextSize('géante') === 'normal'
  const resolveOk =
    appearance.resolveTheme('auto', true) === 'dark' &&
    appearance.resolveTheme('auto', false) === 'light' &&
    appearance.resolveTheme('light', true) === 'light' &&
    appearance.resolveTheme('dark', false) === 'dark'
  check(
    themesOk && sizesOk && resolveOk,
    'réglages : thème et taille relus tels quels (inconnu → automatique, normale) ; « automatique » suit le téléphone',
  )
}

/**
 * Exécute le script de index.html avec un faux navigateur et renvoie les attributs posés sur
 * <html> : { theme, textSize }. `saved` est le contenu du stockage, ou null s'il est refusé.
 */
function runIndexScript(script, saved, systemPrefersDark) {
  const documentElement = { dataset: {} }
  const localStorage = {
    getItem(key) {
      if (saved === null) {
        throw new Error('stockage refusé')
      }
      return saved[key] ?? null
    },
  }
  const window = { matchMedia: () => ({ matches: systemPrefersDark }) }
  new Function('localStorage', 'window', 'document', script)(localStorage, window, {
    documentElement,
  })
  return documentElement.dataset
}

/**
 * Le script de index.html et l'app affichent le même thème et la même taille, pour toutes les
 * valeurs que l'app enregistre et quand rien n'est enregistré (ou que le stockage est refusé).
 */
export function checkIndexScript({ appearance }, check, root) {
  const html = readFileSync(join(root, 'index.html'), 'utf8')
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? ''
  const cases = []
  for (const theme of [...appearance.THEME_CHOICES, null]) {
    for (const textSize of [...appearance.TEXT_SIZES, null]) {
      for (const systemPrefersDark of [true, false]) {
        const saved = {}
        if (theme) saved[appearance.THEME_KEY] = theme
        if (textSize) saved[appearance.TEXT_SIZE_KEY] = textSize
        cases.push({ saved, systemPrefersDark })
      }
    }
  }
  cases.push({ saved: null, systemPrefersDark: true }) // stockage refusé
  const mismatches = cases.filter(({ saved, systemPrefersDark }) => {
    const read = (key) => (saved === null ? null : (saved[key] ?? null))
    const expectedTheme = appearance.resolveTheme(
      appearance.parseThemeChoice(read(appearance.THEME_KEY)),
      systemPrefersDark,
    )
    const expectedSize = appearance.parseTextSize(read(appearance.TEXT_SIZE_KEY))
    const shown = runIndexScript(script, saved, systemPrefersDark)
    return shown.theme !== expectedTheme || shown.textSize !== expectedSize
  })
  check(
    script !== '' && mismatches.length === 0,
    `réglages : le script de index.html donne le même thème et la même taille que l’app (${cases.length} cas)`,
  )
}

/**
 * Barre du haut du téléphone (audit n°04, BUG-01) : index.html a la balise theme-color, et
 * changer de thème lui donne la couleur de fond du thème. On imite le navigateur : la couleur
 * de fond « lue dans global.css » dépend ici du thème posé sur <html>.
 */
export function checkThemeColor({ appearance }, check, root) {
  const html = readFileSync(join(root, 'index.html'), 'utf8')
  const themeColorTag = {
    content: '#f1e5d1',
    setAttribute(name, value) {
      this[name] = value
    },
  }
  const documentElement = { dataset: {} }
  const backgrounds = { light: '#f1e5d1', dark: '#1e1f27' }
  globalThis.window = { matchMedia: () => ({ matches: false }) }
  globalThis.document = { documentElement, querySelector: () => themeColorTag }
  globalThis.getComputedStyle = () => ({
    getPropertyValue: (name) =>
      name === '--color-background' ? ` ${backgrounds[documentElement.dataset.theme]}` : '',
  })
  const shown = {}
  try {
    for (const choice of ['dark', 'light']) {
      globalThis.localStorage = undefined
      appearance.changeTheme(choice)
      shown[choice] = themeColorTag.content
    }
  } finally {
    delete globalThis.window
    delete globalThis.document
    delete globalThis.getComputedStyle
    delete globalThis.localStorage
  }
  check(
    html.includes('<meta name="theme-color" content="#f1e5d1" />') &&
      shown.dark === '#1e1f27' &&
      shown.light === '#f1e5d1',
    'réglages : la barre du haut du téléphone prend la couleur de fond du thème (sombre, puis clair)',
  )
}

/** global.css a bien un style pour le thème sombre et pour chaque taille agrandie. */
export function checkSettingsStyles({ appearance }, check, root) {
  const css = readFileSync(join(root, 'src/styles/global.css'), 'utf8')
  const enlargedSizes = appearance.TEXT_SIZES.filter((size) => size !== 'normal')
  check(
    css.includes(":root[data-theme='dark'] {") &&
      !css.includes('prefers-color-scheme') &&
      enlargedSizes.every((size) => css.includes(`:root[data-text-size='${size}'] {`)),
    'réglages : global.css colore le thème sombre et agrandit le texte pour chaque taille',
  )
}
