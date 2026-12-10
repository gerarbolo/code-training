// Examen ou séance d'entraînement terminés, tels qu'ils sont gardés dans l'historique (F-015) :
// ce qu'il faut pour les afficher dans la liste (date, score, réussi) et revoir leur correction.
// Les réponses sont enregistrées par question de la banque (Q0001…), en lettres de la banque,
// pour pouvoir suivre plus tard la progression question par question (CLAUDE.md, section 3).

import type { Letter, SeriesItem, ThemeId } from '../types/content'
import { fromBankKeys, getDisplayedQuestion, toBankKeys, type DisplayedQuestion } from './content'
import type { TimerMode } from './examSession'
import { PASS_MARK, correctExam } from './scoring'

/** Réponse donnée à une question de l'examen. */
export type AttemptAnswer = SeriesItem & {
  selectedKeys: Letter[] // lettres cochées, en lettres de la banque (vide = sans réponse)
  isCorrect: boolean
}

/** Examen blanc (série ou aléatoire) ou séance d'entraînement (thème, révision, test de niveau). */
export type AttemptKind = 'exam' | 'training'

export type Attempt = {
  version: 1 // format de l'enregistrement, à augmenter s'il change
  id: string // ex. « S07-1765290000000 » : examen + heure de début, unique sur l'appareil
  kind: AttemptKind // absent des fiches d'avant M2.1 : ce sont des examens (lib/history.ts)
  // « S07 », « aleatoire » (lib/examSubject.ts) ; « theme-secours », « erreurs »… (getTopicExamId)
  examId: string
  seriesNo: number | null // numéro de série ; null sinon
  themeId: ThemeId | null // thème d'un entraînement par thème ; null sinon
  timerMode: TimerMode // « none » pour un entraînement
  startedAt: number // heures en millisecondes
  finishedAt: number
  score: number
  total: number
  isPassed: boolean // examen réussi (score ≥ 35) ; toujours faux pour un entraînement
  answers: AttemptAnswer[] // une par question, dans l'ordre de l'examen
}

/** D'où vient la fiche : quel examen ou quelle séance, et ses questions. */
export type AttemptSource = Pick<Attempt, 'kind' | 'examId' | 'seriesNo' | 'themeId'> & {
  items: SeriesItem[] // questions, avec l'ordre d'affichage de leurs réponses
}

/** Chrono et heures de début et de fin (en ms) de l'examen ou de la séance. */
export type AttemptTimes = Pick<Attempt, 'timerMode' | 'startedAt' | 'finishedAt'>

/**
 * Prépare la fiche d'un examen ou d'une séance terminés.
 * `questions` : les questions affichées, dans l'ordre ; `answers` : les lettres cochées.
 */
export function createAttempt(
  source: AttemptSource,
  questions: DisplayedQuestion[],
  answers: Letter[][],
  times: AttemptTimes,
): Attempt {
  const { score, results } = correctExam(questions, answers)
  const { items, ...identity } = source
  return {
    version: 1,
    id: `${source.examId}-${times.startedAt}`,
    ...identity,
    ...times,
    score,
    total: questions.length,
    isPassed: source.kind === 'exam' && score >= PASS_MARK,
    answers: results.map((result, index) => ({
      id: items[index].id,
      order: items[index].order,
      selectedKeys: toBankKeys(result.displayed, result.selected),
      isCorrect: result.isCorrect,
    })),
  }
}

/** Questions et réponses d'un examen enregistré, prêtes pour la correction (correctExam). */
export function getAttemptReview(attempt: Attempt): {
  questions: DisplayedQuestion[]
  answers: Letter[][]
} {
  const questions = attempt.answers.map((answer) => getDisplayedQuestion(answer))
  const answers = attempt.answers.map((answer, index) =>
    fromBankKeys(questions[index], answer.selectedKeys),
  )
  return { questions, answers }
}

/** Meilleur résultat d'un examen (série) : meilleur score, et réussi au moins une fois. */
export type BestResult = { bestScore: number; total: number; isPassed: boolean }

/** Seulement les examens blancs (pas les séances d'entraînement). */
export function getExamAttempts(attempts: Attempt[]): Attempt[] {
  return attempts.filter((attempt) => attempt.kind === 'exam')
}

/** Identifiants des questions de la banque déjà répondues (examens et entraînements). */
export function getAnsweredIds(attempts: Attempt[]): Set<string> {
  return new Set(attempts.flatMap((attempt) => attempt.answers.map((answer) => answer.id)))
}

/**
 * Questions à revoir (F-012) : celles dont la **dernière** réponse était fausse ou vide, tous
 * modes confondus. Réussie une fois, une question sort de la liste ; ratée de nouveau, elle
 * revient (choix de l'utilisateur du 2026-12-09). Renvoie leurs identifiants de banque.
 */
export function getMistakeIds(attempts: Attempt[]): string[] {
  // Du plus ancien au plus récent : la dernière réponse à chaque question l'emporte
  const byDate = [...attempts].sort((first, second) => first.finishedAt - second.finishedAt)
  const lastResult = new Map<string, boolean>()
  for (const attempt of byDate) {
    for (const answer of attempt.answers) {
      lastResult.set(answer.id, answer.isCorrect)
    }
  }
  return [...lastResult].filter(([, isCorrect]) => !isCorrect).map(([id]) => id)
}

/** Meilleur résultat de chaque examen déjà passé, par identifiant (« S07 »…) : badges (F-016). */
export function getBestResults(attempts: Attempt[]): Map<string, BestResult> {
  const best = new Map<string, BestResult>()
  for (const attempt of getExamAttempts(attempts)) {
    const previous = best.get(attempt.examId)
    best.set(attempt.examId, {
      bestScore: Math.max(previous?.bestScore ?? 0, attempt.score),
      total: attempt.total,
      isPassed: (previous?.isPassed ?? false) || attempt.isPassed,
    })
  }
  return best
}

/**
 * Meilleur score de tous les examens, entraînements exclus ; null s'il n'y en a aucun (un 0
 * affiché se lirait comme un vrai score, audit n°05, BUG-04).
 */
export function getBestScore(attempts: Attempt[]): number | null {
  const scores = getExamAttempts(attempts).map((attempt) => attempt.score)
  return scores.length === 0 ? null : Math.max(...scores)
}
