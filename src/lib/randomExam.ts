// Tirage d'un examen aléatoire (F-002) : 4 questions par thème, soit 40 questions
// différentes de la banque, dans un ordre au hasard (thèmes mélangés, comme à l'examen
// officiel, choix de l'utilisateur du 2026-12-09), avec l'ordre des réponses mélangé.
// Aucune réponse de la banque ne renvoie à une autre (« A et B »…) : on peut les mélanger.

import type { Question, SeriesItem } from '../types/content'
import { LETTERS, THEME_IDS, getQuestionsOfTheme } from './content'
import { shuffle } from './shuffle'

/** Questions tirées dans chacun des 10 thèmes. */
export const QUESTIONS_PER_THEME = 4

/** Nombre de questions d'un examen aléatoire : 4 × 10 thèmes = 40. */
export const RANDOM_EXAM_SIZE = THEME_IDS.length * QUESTIONS_PER_THEME

/**
 * Tire un examen aléatoire : la liste de ses 40 questions, chacune avec l'ordre
 * d'affichage de ses réponses (même format qu'une question de série).
 * `random` peut être remplacé pour les contrôles automatiques.
 */
export function drawRandomExam(random: () => number = Math.random): SeriesItem[] {
  const drawn: Question[] = []
  for (const themeId of THEME_IDS) {
    // Sans doublon : on prend les premières d'une copie mélangée du thème
    drawn.push(...shuffle(getQuestionsOfTheme(themeId), random).slice(0, QUESTIONS_PER_THEME))
  }
  return shuffle(drawn, random).map((question) => ({
    id: question.id,
    order: shuffle(LETTERS, random),
  }))
}
