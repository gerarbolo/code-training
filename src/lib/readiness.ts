// Indice « prêt pour l'examen » (F-019, M3.3). Choix de l'utilisateur du 2026-12-09 :
// - un pourcentage : moyenne des 5 derniers examens rapportée à l'objectif de 38/40
//   (38 de moyenne = 100 %, plafonné à 100 %) ;
// - la règle du cahier (p. 2, « Consolider la progression ») : « Viser plusieurs résultats de
//   38/40 ou plus sur des séries différentes » ; ici 3 séries différentes parmi les 10
//   derniers examens. « Prêt » seulement quand cette règle est remplie.
// Un examen aléatoire compte comme une série à part (ses questions changent à chaque tirage).
// Les entraînements ne comptent pas. Rien n'est stocké : tout vient de l'historique.

import { getExamAttempts, type Attempt } from './attempt'

/** Score visé par le cahier sur une série. */
export const READY_SCORE = 38

/** Nombre de séries différentes à 38/40 ou plus pour être prêt. */
export const READY_SERIES_COUNT = 3

/** Examens regardés pour la règle du cahier : les 10 derniers. */
export const READY_WINDOW = 10

/** Examens de la moyenne : les 5 derniers. */
export const AVERAGE_WINDOW = 5

export type Readiness = {
  percent: number // moyenne rapportée à 38, de 0 à 100
  averageScore: number // moyenne arrondie des examens de la moyenne
  averageCount: number // examens dans la moyenne (5, ou moins au début)
  total: number // questions d'un examen (40)
  qualifying: Attempt[] // séries différentes à 38/40 ou plus (le meilleur de chacune), du plus récent au plus ancien
  isReady: boolean
}

/** Indice calculé depuis l'historique (examens et séances mêlés) ; null sans aucun examen. */
export function getReadiness(attempts: Attempt[]): Readiness | null {
  const recentFirst = [...getExamAttempts(attempts)].sort(
    (first, second) => second.finishedAt - first.finishedAt,
  )
  if (recentFirst.length === 0) return null
  const averaged = recentFirst.slice(0, AVERAGE_WINDOW)
  const average = averaged.reduce((sum, attempt) => sum + attempt.score, 0) / averaged.length
  const qualifying = getQualifyingSeries(recentFirst.slice(0, READY_WINDOW))
  return {
    percent: Math.min(100, Math.round((average / READY_SCORE) * 100)),
    averageScore: Math.round(average),
    averageCount: averaged.length,
    total: recentFirst[0].total,
    qualifying,
    isReady: qualifying.length >= READY_SERIES_COUNT,
  }
}

/** Séries différentes à 38/40 ou plus parmi `exams` (le meilleur résultat de chacune). */
function getQualifyingSeries(exams: Attempt[]): Attempt[] {
  const bestBySeries = new Map<string, Attempt>()
  for (const exam of exams) {
    if (exam.score < READY_SCORE) continue
    // Une série = son identifiant (« S07 ») ; chaque examen aléatoire est une série à part
    const seriesKey = exam.seriesNo === null ? exam.id : exam.examId
    const best = bestBySeries.get(seriesKey)
    if (!best || exam.score > best.score) bestBySeries.set(seriesKey, exam)
  }
  return [...bestBySeries.values()].sort((first, second) => second.finishedAt - first.finishedAt)
}
