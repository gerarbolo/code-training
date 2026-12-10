// Apparence choisie dans les Réglages (F-039, F-040, M5.1) : thème automatique, clair ou sombre,
// et taille du texte. Le choix est retenu sur l'appareil et appliqué à la page par deux attributs
// de <html> (data-theme, data-text-size) que lit src/styles/global.css.
// index.html applique les mêmes réglages avant le premier affichage (petit script) : ses clés et
// ses valeurs doivent rester celles d'ici (vérifié par tools/check-settings.mjs).

import { readItem, writeItem } from './storage'

export const THEME_CHOICES = ['auto', 'light', 'dark'] as const
export type ThemeChoice = (typeof THEME_CHOICES)[number]

// 100 %, 115 % et 130 % de la taille de base (choix de l'utilisateur, 2026-12-10)
export const TEXT_SIZES = ['normal', 'large', 'xlarge'] as const
export type TextSize = (typeof TEXT_SIZES)[number]

export const THEME_KEY = 'code-training.theme'
export const TEXT_SIZE_KEY = 'code-training.text-size'

const DARK_SYSTEM_QUERY = '(prefers-color-scheme: dark)'

/** Thème enregistré, ou « automatique » si rien (ou une valeur inconnue) n'est enregistré. */
export function parseThemeChoice(saved: string | null): ThemeChoice {
  return THEME_CHOICES.find((choice) => choice === saved) ?? 'auto'
}

/** Taille enregistrée, ou la taille normale si rien (ou une valeur inconnue) n'est enregistré. */
export function parseTextSize(saved: string | null): TextSize {
  return TEXT_SIZES.find((size) => size === saved) ?? 'normal'
}

/** Thème à afficher : « automatique » suit le réglage du téléphone ou de l'ordinateur. */
export function resolveTheme(choice: ThemeChoice, systemPrefersDark: boolean): 'light' | 'dark' {
  if (choice === 'auto') {
    return systemPrefersDark ? 'dark' : 'light'
  }
  return choice
}

export function loadThemeChoice(): ThemeChoice {
  return parseThemeChoice(readItem(THEME_KEY))
}

export function loadTextSize(): TextSize {
  return parseTextSize(readItem(TEXT_SIZE_KEY))
}

/** Montre le thème choisi sur la page. */
export function applyTheme(choice: ThemeChoice): void {
  const systemPrefersDark = window.matchMedia(DARK_SYSTEM_QUERY).matches
  document.documentElement.dataset.theme = resolveTheme(choice, systemPrefersDark)
}

/** Montre la taille de texte choisie sur la page. */
export function applyTextSize(size: TextSize): void {
  document.documentElement.dataset.textSize = size
}

/** Retient le thème choisi et l'applique tout de suite. */
export function changeTheme(choice: ThemeChoice): void {
  writeItem(THEME_KEY, choice)
  applyTheme(choice)
}

/** Retient la taille choisie et l'applique tout de suite. */
export function changeTextSize(size: TextSize): void {
  writeItem(TEXT_SIZE_KEY, size)
  applyTextSize(size)
}

/**
 * Au démarrage : applique les réglages, puis, en mode automatique, suit le téléphone s'il passe
 * en mode sombre pendant que l'app est ouverte (ex. le soir, à heure fixe).
 */
export function startAppearance(): void {
  applyTheme(loadThemeChoice())
  applyTextSize(loadTextSize())
  window
    .matchMedia(DARK_SYSTEM_QUERY)
    .addEventListener('change', () => applyTheme(loadThemeChoice()))
}
