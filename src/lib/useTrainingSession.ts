// Fait tourner une séance d'entraînement, quel que soit son sujet (lib/trainingTopic.ts) : prépare les
// questions, garde l'état (lib/trainingSession.ts), enregistre l'avancement pour la reprise
// (lib/savedTraining.ts), puis range la séance terminée dans l'historique (lib/history.ts).

import { useEffect, useMemo, useReducer } from 'react'
import type { Letter, SeriesItem } from '../types/content'
import { createAttempt } from './attempt'
import { getDisplayedQuestion } from './content'
import { saveAttempt } from './history'
import { clearSavedTraining, saveTraining } from './savedTraining'
import {
  createTrainingState,
  getTrainingProgress,
  resumeTrainingState,
  trainingReducer,
  type TrainingProgress,
} from './trainingSession'
import { getTopicExamId, getTopicThemeId, type TrainingTopic } from './trainingTopic'

type TrainingSetup = {
  topic: TrainingTopic
  items: SeriesItem[] // questions tirées (lib/trainingDraw.ts) ou relues (séance reprise)
  resumeFrom: TrainingProgress | null // null : nouvelle séance
}

export function useTrainingSession({ topic, items, resumeFrom }: TrainingSetup) {
  const questions = useMemo(() => items.map(getDisplayedQuestion), [items])
  const [state, dispatch] = useReducer(trainingReducer, resumeFrom, (progress) =>
    progress ? resumeTrainingState(progress) : createTrainingState(items.length, Date.now()),
  )

  // Enregistrement à chaque changement : la séance peut être reprise après une pause ou
  // une fermeture. Une fois terminée, elle n'est plus à reprendre.
  useEffect(() => {
    if (state.finishedAt === null) {
      saveTraining({ topic, items, ...getTrainingProgress(state) })
    } else {
      clearSavedTraining()
    }
  }, [topic, items, state])

  // Séance terminée : rangée dans l'historique avec l'étiquette « Entraînement » (F-015).
  // Le passage bilan ↔ correction réécrit la même fiche (même identifiant).
  useEffect(() => {
    if (state.finishedAt === null) return
    const source = {
      kind: 'training' as const,
      examId: getTopicExamId(topic),
      seriesNo: null,
      themeId: getTopicThemeId(topic), // null pour une révision ou le test de niveau
      items,
    }
    const times = {
      timerMode: 'none' as const,
      startedAt: state.startedAt,
      finishedAt: state.finishedAt,
    }
    void saveAttempt(createAttempt(source, questions, state.answers, times))
  }, [topic, items, questions, state])

  // L'heure est lue ici, au moment de l'action, puis transmise à la logique pure
  const actions = {
    toggle: (letter: Letter) => dispatch({ type: 'toggle', letter }),
    check: () => dispatch({ type: 'check', now: Date.now() }),
    next: () => dispatch({ type: 'next', now: Date.now() }),
    restart: () => dispatch({ type: 'restart', now: Date.now() }),
    showCorrection: () => dispatch({ type: 'showCorrection' }),
    showResult: () => dispatch({ type: 'showResult' }),
  }

  return { questions, state, actions }
}
