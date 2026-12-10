// Tirage des questions d'une séance d'entraînement, dans un ordre au hasard et avec leurs
// réponses mélangées :
// - sur un thème (F-011) : 20 questions du thème, **d'abord celles jamais répondues** (choix de
//   l'utilisateur du 2026-12-09 : à force de séances, on parcourt tout le thème), complétées
//   au hasard par des questions déjà vues ;
// - révision (erreurs F-012, ou questions à revoir aujourd'hui F-013) : jusqu'à 20 questions
//   de la liste, prises au hasard.

import type { SeriesItem, ThemeId } from '../types/content'
import { LETTERS, getQuestionsOfTheme } from './content'
import { shuffle } from './shuffle'

/** Nombre de questions d'une séance (prototype, validé le 2026-12-09). */
export const TRAINING_SIZE = 20

/**
 * Tire les questions d'une séance sur `themeId`.
 * `answeredIds` : identifiants des questions déjà répondues (examens et entraînements de
 * l'historique). `random` peut être remplacé pour les contrôles automatiques.
 */
export function drawTraining(
  themeId: ThemeId,
  answeredIds: Set<string>,
  random: () => number = Math.random,
): SeriesItem[] {
  const themeQuestions = getQuestionsOfTheme(themeId)
  const neverAnswered = themeQuestions.filter((question) => !answeredIds.has(question.id))
  const alreadyAnswered = themeQuestions.filter((question) => answeredIds.has(question.id))
  const chosen = [...shuffle(neverAnswered, random), ...shuffle(alreadyAnswered, random)].slice(
    0,
    TRAINING_SIZE,
  )
  return toShuffledItems(
    chosen.map((question) => question.id),
    random,
  )
}

/**
 * Tire les questions d'une révision : 20 au plus parmi `questionIds` (questions ratées,
 * getMistakeIds, ou à revoir aujourd'hui, getDueReviewIds). Liste vide si `questionIds` l'est.
 */
export function drawReview(
  questionIds: string[],
  random: () => number = Math.random,
): SeriesItem[] {
  // Le premier mélange choisit 20 questions au hasard ; toShuffledItems les remet dans un
  // ordre au hasard (sans effet utile ici) et mélange leurs réponses
  return toShuffledItems(shuffle(questionIds, random).slice(0, TRAINING_SIZE), random)
}

/** Questions dans un ordre au hasard, chacune avec ses réponses mélangées. */
function toShuffledItems(questionIds: string[], random: () => number): SeriesItem[] {
  return shuffle(questionIds, random).map((id) => ({ id, order: shuffle(LETTERS, random) }))
}
