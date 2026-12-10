// Déroulé d'un examen (F-003, F-004, F-005) avec trois chronos au choix :
// - 20 s par question (mode fidèle) : une question à la fois, validation automatique à 0 s,
//   pas de retour en arrière ;
// - 30 min au total : navigation libre entre les questions, fin automatique à 0 ;
// - sans chrono : comme le mode fidèle, mais sans limite de temps.
// Tout l'état de l'examen évolue ici, par des « actions » (cocher, valider, tic du chrono…),
// ce qui garde les composants simples et la logique vérifiable sans affichage.

import type { Letter } from '../types/content'
import { toggleAnswer } from './scoring'

/** Les trois chronos proposés avant l'examen. */
export type TimerMode = 'perQuestion' | 'global' | 'none'
export const TIMER_MODES: TimerMode[] = ['perQuestion', 'global', 'none']

/** Temps accordé par question, comme à l'examen officiel. */
export const SECONDS_PER_QUESTION = 20
/** Temps total du mode « 30 min » (navigation libre). */
export const GLOBAL_EXAM_SECONDS = 30 * 60

/** Étape de l'examen affichée à l'écran. */
export type ExamPhase = 'question' | 'result' | 'correction'

export type ExamState = {
  phase: ExamPhase
  timerMode: TimerMode
  questionCount: number
  currentIndex: number // question affichée, de 0 à questionCount - 1
  answers: Letter[][] // lettres cochées, une case par question (vide = sans réponse)
  deadline: number | null // heure (en ms) où le chrono arrive à 0 ; null sans chrono
  secondsLeft: number | null // secondes restantes affichées ; null sans chrono
  startedAt: number // heure (en ms) du début de l'examen : identifie l'examen dans l'historique
  finishedAt: number | null // heure de fin (passage au résultat) ; null tant qu'il est en cours
}

// `now` est fourni par le composant (Date.now()) : la logique reste ainsi prévisible et testable.
export type ExamAction =
  | { type: 'toggle'; letter: Letter }
  | { type: 'validate'; now: number } // 20 s et sans chrono : passer à la suivante
  | { type: 'goTo'; index: number } // 30 min : aller à une autre question
  | { type: 'finish'; now: number } // 30 min : terminer avant la fin du temps
  | { type: 'tick'; now: number }
  | { type: 'showCorrection' }
  | { type: 'showResult' }

/**
 * Ce qu'il faut garder pour reprendre un examen interrompu (F-009) :
 * réponses, question en cours et temps restant (null sans chrono).
 */
export type ExamProgress = {
  timerMode: TimerMode
  currentIndex: number
  answers: Letter[][]
  timeLeftMs: number | null
  startedAt: number
}

/** Vrai si le mode permet de revenir sur les questions (seulement « 30 min au total »). */
export function hasFreeNavigation(timerMode: TimerMode): boolean {
  return timerMode === 'global'
}

/** État de départ : première question, rien de coché, chrono plein. */
export function createExamState(
  questionCount: number,
  timerMode: TimerMode,
  now: number,
): ExamState {
  const fullTimeMs = getFullTimeMs(timerMode)
  return {
    phase: 'question',
    timerMode,
    questionCount,
    currentIndex: 0,
    answers: Array.from({ length: questionCount }, () => []),
    deadline: fullTimeMs === null ? null : now + fullTimeMs,
    secondsLeft: fullTimeMs === null ? null : fullTimeMs / 1000,
    startedAt: now,
    finishedAt: null,
  }
}

/**
 * Reprend un examen interrompu là où il s'était arrêté.
 * 20 s par question : la question en cours repart avec 20 s pleines (choix de l'utilisateur,
 * 2026-12-09 : pas de pénalité pour une interruption). 30 min : le temps restant est conservé.
 */
export function resumeExamState(progress: ExamProgress, now: number): ExamState {
  const timeLeftMs =
    progress.timerMode === 'global' ? progress.timeLeftMs : getFullTimeMs(progress.timerMode)
  return {
    phase: 'question',
    timerMode: progress.timerMode,
    questionCount: progress.answers.length,
    currentIndex: progress.currentIndex,
    answers: progress.answers,
    deadline: timeLeftMs === null ? null : now + timeLeftMs,
    secondsLeft: timeLeftMs === null ? null : toDisplayedSeconds(timeLeftMs),
    startedAt: progress.startedAt,
    finishedAt: null,
  }
}

/** Photographie de l'examen en cours, à enregistrer pour pouvoir le reprendre. */
export function getExamProgress(state: ExamState, now: number): ExamProgress {
  return {
    timerMode: state.timerMode,
    currentIndex: state.currentIndex,
    answers: state.answers,
    timeLeftMs: state.deadline === null ? null : Math.max(0, state.deadline - now),
    startedAt: state.startedAt,
  }
}

/** Fait évoluer l'examen selon l'action reçue et renvoie le nouvel état. */
export function examReducer(state: ExamState, action: ExamAction): ExamState {
  if (state.phase !== 'question') {
    // Examen terminé : seules les bascules résultat ↔ correction sont possibles
    if (action.type === 'showCorrection') return { ...state, phase: 'correction' }
    if (action.type === 'showResult') return { ...state, phase: 'result' }
    return state
  }
  const isFree = hasFreeNavigation(state.timerMode)
  switch (action.type) {
    case 'toggle':
      return { ...state, answers: toggleAnswer(state.answers, state.currentIndex, action.letter) }
    case 'validate':
      return isFree ? state : validateCurrent(state, action.now)
    case 'goTo':
      return isFree ? goTo(state, action.index) : state
    case 'finish':
      return isFree ? finishExam(state, action.now) : state
    case 'tick':
      return tick(state, action.now)
    case 'showCorrection':
    case 'showResult':
      return state // pas avant la fin de l'examen
  }
}

/** Durée totale du chrono en millisecondes, ou null sans chrono. */
function getFullTimeMs(timerMode: TimerMode): number | null {
  if (timerMode === 'perQuestion') return SECONDS_PER_QUESTION * 1000
  if (timerMode === 'global') return GLOBAL_EXAM_SECONDS * 1000
  return null
}

/** Secondes affichées : arrondi au-dessus, pour n'afficher 0 qu'à la toute fin. */
function toDisplayedSeconds(timeLeftMs: number): number {
  return Math.max(0, Math.ceil(timeLeftMs / 1000))
}

/**
 * Passe à la question suivante (ou au résultat après la dernière).
 * La réponse cochée est gardée telle quelle : sans retour en arrière, elle n'est plus modifiable.
 */
function validateCurrent(state: ExamState, now: number): ExamState {
  const isLastQuestion = state.currentIndex + 1 >= state.questionCount
  if (isLastQuestion) {
    return finishExam(state, now)
  }
  const nextState = { ...state, currentIndex: state.currentIndex + 1 }
  if (state.timerMode === 'perQuestion') {
    // Nouveau chrono de 20 s pour la question suivante
    nextState.deadline = now + SECONDS_PER_QUESTION * 1000
    nextState.secondsLeft = SECONDS_PER_QUESTION
  }
  return nextState
}

/** Fin de l'examen : passage au résultat, heure de fin notée pour l'historique (F-015). */
function finishExam(state: ExamState, now: number): ExamState {
  return { ...state, phase: 'result', finishedAt: now }
}

/** Navigation libre (mode 30 min) : affiche une autre question, sans rien valider. */
function goTo(state: ExamState, index: number): ExamState {
  const isValidIndex = Number.isInteger(index) && index >= 0 && index < state.questionCount
  return isValidIndex ? { ...state, currentIndex: index } : state
}

/**
 * Met à jour le chrono. Le temps restant est recalculé depuis l'heure limite
 * (et non décompté seconde par seconde) : si le téléphone se met en veille ou si l'on
 * change d'onglet, le temps continue de s'écouler comme à l'examen.
 * À 0 : 20 s → la question est validée avec ce qui est coché (vide si rien) ;
 * 30 min → l'examen se termine.
 */
function tick(state: ExamState, now: number): ExamState {
  if (state.deadline === null) {
    return state // sans chrono
  }
  const secondsLeft = toDisplayedSeconds(state.deadline - now)
  if (secondsLeft > 0) {
    // Même état si l'affichage ne change pas : l'écran n'est pas redessiné pour rien
    return secondsLeft === state.secondsLeft ? state : { ...state, secondsLeft }
  }
  if (state.timerMode === 'global') {
    return finishExam({ ...state, secondsLeft: 0 }, now)
  }
  return validateCurrent(state, now)
}
