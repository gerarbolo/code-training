// Fait tourner un examen (série ou examen aléatoire) : prépare les 40 questions, garde l'état de
// l'examen (lib/examSession.ts), fait avancer le chrono, enregistre l'avancement
// pour pouvoir reprendre (lib/savedExam.ts), puis range l'examen terminé dans l'historique
// (lib/history.ts). Les écrans n'ont plus qu'à afficher
// `state` et appeler les actions (cocher, valider, naviguer, voir la correction…).

import { useEffect, useMemo, useReducer } from 'react'
import type { Letter } from '../types/content'
import { createAttempt } from './attempt'
import { getDisplayedQuestion } from './content'
import {
  createExamState,
  examReducer,
  getExamProgress,
  resumeExamState,
  type ExamProgress,
  type TimerMode,
} from './examSession'
import type { ExamSubject } from './examSubject'
import { saveAttempt } from './history'
import { clearSavedExam, saveExam } from './savedExam'

// Le chrono vérifie l'heure 4 fois par seconde : le chiffre change au bon moment,
// même si une vérification tombe en retard.
const TIMER_CHECK_MS = 250

/** Comment démarrer : un nouvel examen avec un chrono, ou la reprise d'un examen enregistré. */
export type ExamStart = { timerMode: TimerMode } | { resumeFrom: ExamProgress }

export function useExamSession(subject: ExamSubject, start: ExamStart) {
  const questions = useMemo(() => subject.items.map(getDisplayedQuestion), [subject])
  const [state, dispatch] = useReducer(examReducer, start, (initial) =>
    'resumeFrom' in initial
      ? resumeExamState(initial.resumeFrom, Date.now())
      : createExamState(questions.length, initial.timerMode, Date.now()),
  )

  // Chrono : actif seulement pendant les questions, et s'il y a un chrono
  const hasTimer = state.deadline !== null
  useEffect(() => {
    if (state.phase !== 'question' || !hasTimer) return
    const timerId = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), TIMER_CHECK_MS)
    return () => clearInterval(timerId)
  }, [state.phase, hasTimer])

  // Enregistrement à chaque changement (réponse, question, seconde du chrono) : un examen
  // interrompu à tout moment peut être repris. Une fois terminé, il n'y a plus rien à reprendre.
  useEffect(() => {
    if (state.phase === 'question') {
      saveExam(subject, getExamProgress(state, Date.now()))
    } else {
      clearSavedExam()
    }
  }, [subject, state])

  // Examen terminé : rangé dans l'historique (F-015). Après la fin, l'état ne change plus que
  // pour passer du résultat à la correction : la même fiche (même identifiant) est alors réécrite.
  useEffect(() => {
    if (state.finishedAt === null) return
    const source = {
      kind: 'exam' as const,
      examId: subject.id,
      seriesNo: subject.seriesNo,
      themeId: null,
      items: subject.items,
    }
    const { timerMode, startedAt, finishedAt } = state
    void saveAttempt(
      createAttempt(source, questions, state.answers, { timerMode, startedAt, finishedAt }),
    )
  }, [subject, questions, state])

  // L'heure est lue ici, au moment de l'action, puis transmise à la logique pure
  const actions = {
    toggle: (letter: Letter) => dispatch({ type: 'toggle', letter }),
    validate: () => dispatch({ type: 'validate', now: Date.now() }),
    goTo: (index: number) => dispatch({ type: 'goTo', index }),
    finish: () => dispatch({ type: 'finish', now: Date.now() }),
    showCorrection: () => dispatch({ type: 'showCorrection' }),
    showResult: () => dispatch({ type: 'showResult' }),
  }

  return { questions, state, actions }
}
