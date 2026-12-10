// Taux de réussite par thème (F-018, M3.2), affichés sur l'écran Thèmes. Choix de l'utilisateur
// du 2026-12-09 :
// - toutes les réponses données comptent, examens et entraînements, depuis le début (une
//   question répondue trois fois compte trois fois ; une réponse vide est fausse) ;
// - le taux n'est donné qu'à partir de 5 réponses dans le thème (évite un 100 % ou un 0 %
//   trompeur après une ou deux questions) ;
// - les 2 thèmes au taux le plus bas sont signalés comme points faibles.
// Rien n'est stocké : tout est recalculé depuis l'historique.

import type { ThemeId } from '../types/content'
import type { Attempt } from './attempt'
import { THEME_IDS, getQuestionsOfTheme } from './content'

/** Nombre de réponses dans un thème avant d'afficher son taux. */
export const MIN_ANSWERS_FOR_RATE = 5

/** Nombre de thèmes signalés comme points faibles. */
export const WEAK_THEME_COUNT = 2

/** Réponses données dans un thème ; `percent` arrondi, null avant 5 réponses. */
export type ThemeRate = {
  themeId: ThemeId
  correct: number
  answered: number
  percent: number | null
}

/** Taux de chaque thème, dans l'ordre officiel des thèmes. */
export function getThemeRates(attempts: Attempt[]): ThemeRate[] {
  const themeOfQuestion = new Map<string, ThemeId>()
  for (const themeId of THEME_IDS) {
    for (const question of getQuestionsOfTheme(themeId)) themeOfQuestion.set(question.id, themeId)
  }
  const counts = new Map(THEME_IDS.map((themeId) => [themeId, { correct: 0, answered: 0 }]))
  for (const attempt of attempts) {
    for (const answer of attempt.answers) {
      const themeId = themeOfQuestion.get(answer.id)
      const count = themeId ? counts.get(themeId) : undefined
      if (!count) continue // question absente de la banque : ignorée
      count.answered += 1
      if (answer.isCorrect) count.correct += 1
    }
  }
  return THEME_IDS.map((themeId) => {
    const { correct, answered } = counts.get(themeId) ?? { correct: 0, answered: 0 }
    const hasEnough = answered >= MIN_ANSWERS_FOR_RATE
    return {
      themeId,
      correct,
      answered,
      percent: hasEnough ? Math.round((correct / answered) * 100) : null,
    }
  })
}

/**
 * Points faibles : les 2 thèmes au taux le plus bas parmi ceux qui ont un taux (calcul exact,
 * pas le pourcentage arrondi ; à égalité, l'ordre officiel des thèmes). Aucun tant que moins
 * de 2 thèmes ont un taux : un seul thème commencé n'est « faible » par rapport à rien.
 */
export function getWeakThemeIds(rates: ThemeRate[]): ThemeId[] {
  const rated = rates.filter((rate) => rate.percent !== null)
  if (rated.length < WEAK_THEME_COUNT) return []
  // Tri stable : à égalité, les thèmes gardent l'ordre officiel
  const byRate = [...rated].sort(
    (first, second) => first.correct / first.answered - second.correct / second.answered,
  )
  return byRate.slice(0, WEAK_THEME_COUNT).map((rate) => rate.themeId)
}
