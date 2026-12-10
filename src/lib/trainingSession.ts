// Déroulé d'une séance d'entraînement (F-011 à F-014) : pas de chrono, et après chaque
// question la correction s'affiche tout de suite (« Vérifier »), avant « Question suivante ».
// Comme pour l'examen (lib/examSession.ts), tout l'état évolue ici par des actions,
// sans affichage, pour rester simple et vérifiable.

import type { Letter } from '../types/content'
import type { DisplayedQuestion } from './content'
import { isAnswerCorrect, toggleAnswer } from './scoring'

/**
 * Délai après « Vérifier » pendant lequel « Question suivante » est ignoré (audit n°05, BUG-02) :
 * les deux boutons occupent la même place, et un double appui involontaire (150 à 250 ms entre
 * les deux) passait sinon directement à la question suivante, sans montrer la correction.
 */
export const NEXT_DELAY_MS = 500

/**
 * Étape affichée : une question à laquelle répondre, la correction de cette question,
 * puis à la fin le bilan de la séance et la correction complète.
 */
export type TrainingPhase = 'question' | 'feedback' | 'result' | 'correction'

export type TrainingState = {
  phase: TrainingPhase
  questionCount: number
  currentIndex: number // question affichée, de 0 à questionCount - 1
  answers: Letter[][] // lettres cochées, une case par question (vide = pas encore répondu)
  startedAt: number // heure (en ms) du début : identifie la séance dans l'historique
  finishedAt: number | null // heure de fin (passage au bilan) ; null tant qu'elle est en cours
  checkedAt: number | null // heure du dernier « Vérifier » (délai NEXT_DELAY_MS) ; null sinon
}

// `now` est fourni par le composant (Date.now()) : la logique reste prévisible et testable.
export type TrainingAction =
  | { type: 'toggle'; letter: Letter }
  | { type: 'check'; now: number } // « Vérifier » : la réponse est figée et corrigée
  | { type: 'next'; now: number } // « Question suivante », ou le bilan après la dernière
  | { type: 'restart'; now: number } // pause → « Recommencer » : mêmes questions, rien de coché
  | { type: 'showCorrection' }
  | { type: 'showResult' }

/** Ce qu'il faut garder pour reprendre une séance interrompue (pause → Quitter). */
export type TrainingProgress = Pick<
  TrainingState,
  'phase' | 'currentIndex' | 'answers' | 'startedAt'
>

/** Séance qui commence : première question, rien de coché. */
export function createTrainingState(questionCount: number, now: number): TrainingState {
  return {
    phase: 'question',
    questionCount,
    currentIndex: 0,
    answers: Array.from({ length: questionCount }, () => []),
    startedAt: now,
    finishedAt: null,
    checkedAt: null,
  }
}

/** Séance reprise là où elle s'était arrêtée (question ou correction affichée). */
export function resumeTrainingState(progress: TrainingProgress): TrainingState {
  return { ...progress, questionCount: progress.answers.length, finishedAt: null, checkedAt: null }
}

/** Photographie de la séance en cours, à enregistrer pour la reprendre. */
export function getTrainingProgress(state: TrainingState): TrainingProgress {
  const { phase, currentIndex, answers, startedAt } = state
  return { phase, currentIndex, answers, startedAt }
}

/**
 * Juste / faux de chaque question déjà corrigée : celles d'avant la question affichée, et
 * elle-même après « Vérifier » ; null pour les suivantes. Sert aux segments de la barre du
 * haut et au compteur « 5 bonnes sur 7 ». `questions` : dans l'ordre de la séance.
 */
export function getCheckedResults(
  state: TrainingState,
  questions: DisplayedQuestion[],
): (boolean | null)[] {
  return state.answers.map((letters, index) => {
    const isChecked =
      index < state.currentIndex || (index === state.currentIndex && state.phase === 'feedback')
    return isChecked ? isAnswerCorrect(letters, questions[index].correctLetters) : null
  })
}

/** Fait évoluer la séance selon l'action reçue et renvoie le nouvel état. */
export function trainingReducer(state: TrainingState, action: TrainingAction): TrainingState {
  switch (action.type) {
    case 'toggle':
      return state.phase === 'question'
        ? { ...state, answers: toggleAnswer(state.answers, state.currentIndex, action.letter) }
        : state
    case 'check':
      // Inutile de vérifier une réponse vide : le bouton est d'ailleurs inactif
      return state.phase === 'question' && state.answers[state.currentIndex].length > 0
        ? { ...state, phase: 'feedback', checkedAt: action.now }
        : state
    case 'next':
      return state.phase === 'feedback' && !isTooSoonAfterCheck(state, action.now)
        ? goToNext(state, action.now)
        : state
    case 'restart':
      return createTrainingState(state.questionCount, action.now)
    case 'showCorrection':
      return state.finishedAt === null ? state : { ...state, phase: 'correction' }
    case 'showResult':
      return state.finishedAt === null ? state : { ...state, phase: 'result' }
  }
}

/** Vrai si « Question suivante » arrive moins de NEXT_DELAY_MS après « Vérifier ». */
function isTooSoonAfterCheck(state: TrainingState, now: number): boolean {
  return state.checkedAt !== null && now - state.checkedAt < NEXT_DELAY_MS
}

/** Question suivante, ou bilan de la séance après la dernière (heure de fin notée). */
function goToNext(state: TrainingState, now: number): TrainingState {
  const isLastQuestion = state.currentIndex + 1 >= state.questionCount
  if (isLastQuestion) {
    return { ...state, phase: 'result', finishedAt: now, checkedAt: null }
  }
  return { ...state, phase: 'question', currentIndex: state.currentIndex + 1, checkedAt: null }
}
