// Ce sur quoi porte un examen : une des 80 séries du cahier, ou un examen aléatoire (F-002).
// Les écrans d'examen n'ont besoin que de ces informations, quelle que soit l'origine.

import type { Series, SeriesItem } from '../types/content'
import { LETTERS, getSeriesById, hasQuestion } from './content'

/** Identifiant (et adresse : /examen/aleatoire) de l'examen aléatoire. */
export const RANDOM_EXAM_ID = 'aleatoire'

export type ExamSubject = {
  id: string // "S12" pour une série, RANDOM_EXAM_ID pour un examen aléatoire
  seriesNo: number | null // numéro de la série ; null pour un examen aléatoire
  advice: string | null // conseil de fin de série du cahier (aucun pour un examen aléatoire)
  items: SeriesItem[] // questions, avec l'ordre d'affichage de leurs réponses
}

/** Examen sur une série du cahier. */
export function getSeriesSubject(series: Series): ExamSubject {
  return { id: series.id, seriesNo: series.no, advice: series.conseil, items: series.questions }
}

/** Examen aléatoire, à partir des questions tirées (lib/randomExam.ts). */
export function getRandomSubject(items: SeriesItem[]): ExamSubject {
  return { id: RANDOM_EXAM_ID, seriesNo: null, advice: null, items }
}

/**
 * Retrouve l'examen d'un enregistrement (reprise, F-009), ou null s'il ne correspond plus
 * au contenu de l'app : série inconnue ou modifiée, question absente de la banque.
 */
export function rebuildSubject(id: string, items: SeriesItem[]): ExamSubject | null {
  if (id === RANDOM_EXAM_ID) {
    return areKnownItems(items) ? getRandomSubject(items) : null
  }
  const series = getSeriesById(id)
  if (!series) return null
  const isSameSeries =
    series.questions.length === items.length &&
    series.questions.every(
      (item, index) =>
        item.id === items[index].id && item.order.join() === items[index].order.join(),
    )
  return isSameSeries ? getSeriesSubject(series) : null
}

/**
 * Vrai si chaque question existe dans la banque et a un ordre de réponses valide :
 * sert à vérifier un tirage relu dans le stockage (examen aléatoire, entraînement).
 */
export function areKnownItems(items: SeriesItem[]): boolean {
  return items.every((item) => hasQuestion(item.id) && isLetterOrder(item.order))
}

/** Vrai si `order` contient chacune des lettres A à D une fois. */
function isLetterOrder(order: string[]): boolean {
  return order.length === LETTERS.length && LETTERS.every((letter) => order.includes(letter))
}
