// Tableau de bord de l'historique (M3.1) : courbe des derniers scores d'examen (F-017) et
// jours d'entraînement de suite (F-051). Rien n'est stocké : tout est recalculé depuis
// l'historique, comme les erreurs et les rappels.

import { getExamAttempts, type Attempt } from './attempt'
import { startOfDayPlus } from './dates'

/** Nombre d'examens sur la courbe (choix de l'utilisateur du 2026-12-09 : les 20 derniers). */
export const SCORE_CHART_SIZE = 20

/** Examens qu'il faut pour tracer une courbe (une ligne relie au moins deux points). */
export const MIN_EXAMS_FOR_CHART = 2

/**
 * Examens de la courbe : les 20 derniers examens blancs (séries et aléatoires, sur 40), du
 * plus ancien au plus récent. Les entraînements n'y sont pas : une séance porte sur un seul
 * thème ou sur des erreurs, son score ne se compare pas à celui d'un examen de 40 questions
 * sur les 10 thèmes (choix du 2026-12-09).
 */
export function getScoreHistory(attempts: Attempt[]): Attempt[] {
  const byDate = [...getExamAttempts(attempts)].sort(
    (first, second) => first.finishedAt - second.finishedAt,
  )
  return byDate.slice(-SCORE_CHART_SIZE)
}

/**
 * Jours d'entraînement de suite à l'heure `now` (choix de l'utilisateur du 2026-12-09) : un
 * jour compte s'il a au moins un examen ou une séance terminés. La série continue tant que le
 * dernier de ces jours est aujourd'hui ou hier (on peut encore s'entraîner aujourd'hui) ;
 * sinon elle repart à 0.
 */
export function getDayStreak(attempts: Attempt[], now: number): number {
  const activeDays = new Set(attempts.map((attempt) => startOfDayPlus(attempt.finishedAt, 0)))
  const today = startOfDayPlus(now, 0)
  let day = activeDays.has(today) ? today : startOfDayPlus(now, -1)
  let streak = 0
  while (activeDays.has(day)) {
    streak += 1
    day = startOfDayPlus(day, -1)
  }
  return streak
}
