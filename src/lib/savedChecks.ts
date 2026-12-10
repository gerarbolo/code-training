// Vérifications communes aux données relues dans le stockage du navigateur (examen en cours,
// entraînement en cours) : une donnée abîmée doit être repérée avant d'être utilisée.

import type { Letter, SeriesItem } from '../types/content'

const LETTER_VALUES: unknown[] = ['A', 'B', 'C', 'D']

/** Objet lu dans `text` (JSON), ou null si le texte est illisible ou n'est pas un objet. */
export function parseJsonObject(text: string): Record<string, unknown> | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : null
}

/** Vrai si `value` est une liste de réponses, chacune une liste de lettres A à D. */
export function isAnswerList(value: unknown): value is Letter[][] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (answer) => Array.isArray(answer) && answer.every((letter) => LETTER_VALUES.includes(letter)),
    )
  )
}

/** Vrai si `value` est une liste de questions { id, order } (l'ordre est vérifié ensuite). */
export function isItemList(value: unknown): value is SeriesItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item?.id === 'string' &&
        Array.isArray(item.order) &&
        item.order.every((letter: unknown) => LETTER_VALUES.includes(letter)),
    )
  )
}
