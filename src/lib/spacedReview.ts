// Répétition espacée (F-013), méthode des « boîtes » de Leitner (choix de l'utilisateur du
// 2026-12-09) : une question ratée au moins une fois revient vérifier qu'elle est acquise,
// de plus en plus tard.
// - Ratée : elle est dans « Mes erreurs » (getMistakeIds) jusqu'à ce qu'elle soit réussie.
// - Chaque réussite la renvoie plus loin : 1, 3, 7, 15 puis 30 jours.
// - Réussie au rappel des 30 jours (5 rappels réussis de suite) : maîtrisée, elle ne revient plus.
// - Ratée à n'importe quel moment : retour dans « Mes erreurs », le calendrier repart au début.
// - Réussie avant sa date de rappel (ex. dans un examen) : ne compte pas, sans pénalité.
// Les questions jamais ratées ne sont pas suivies. Tout est recalculé depuis l'historique.

import type { Attempt } from './attempt'
import { startOfDayPlus } from './dates'

/** Délais (en jours) avant le rappel qui suit la 1re, 2e… 5e réussite de suite. */
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 15, 30]

/** Où en est une question ratée au moins une fois. */
export type ReviewState = {
  successCount: number // réussites comptées depuis le dernier échec (0 = dans « Mes erreurs »)
  nextReviewAt: number | null // début du jour du prochain rappel (ms) ; null = maîtrisée
}

/** État suivant d'une question après une réponse donnée à l'heure `answeredAt`. */
function applyAnswer(
  previous: ReviewState | undefined,
  isCorrect: boolean,
  answeredAt: number,
): ReviewState | undefined {
  if (!isCorrect) {
    return { successCount: 0, nextReviewAt: answeredAt } // à revoir tout de suite
  }
  // Jamais ratée, maîtrisée, ou réussie avant la date du rappel : rien ne change
  if (!previous || previous.nextReviewAt === null || answeredAt < previous.nextReviewAt) {
    return previous
  }
  const successCount = previous.successCount + 1
  const delayDays = REVIEW_INTERVALS_DAYS[successCount - 1]
  return {
    successCount,
    nextReviewAt: delayDays === undefined ? null : startOfDayPlus(answeredAt, delayDays),
  }
}

/** Calendrier de chaque question ratée au moins une fois, par identifiant de banque. */
export function getReviewSchedule(attempts: Attempt[]): Map<string, ReviewState> {
  // Du plus ancien au plus récent : chaque réponse fait avancer (ou reculer) la question
  const byDate = [...attempts].sort((first, second) => first.finishedAt - second.finishedAt)
  const schedule = new Map<string, ReviewState>()
  for (const attempt of byDate) {
    for (const answer of attempt.answers) {
      const next = applyAnswer(schedule.get(answer.id), answer.isCorrect, attempt.finishedAt)
      if (next) schedule.set(answer.id, next)
    }
  }
  return schedule
}

/**
 * Questions « à revoir aujourd'hui » : déjà réussies depuis leur dernier échec, et dont la date
 * de rappel est arrivée à l'heure `now`. Les questions ratées n'y sont pas : elles sont dans
 * « Mes erreurs ».
 */
export function getDueReviewIds(attempts: Attempt[], now: number): string[] {
  const dueIds: string[] = []
  for (const [id, state] of getReviewSchedule(attempts)) {
    const isDue = state.successCount > 0 && state.nextReviewAt !== null && now >= state.nextReviewAt
    if (isDue) dueIds.push(id)
  }
  return dueIds
}
