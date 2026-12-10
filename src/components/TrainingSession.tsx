// Déroulé d'une séance d'entraînement (thème, révision ou test de niveau) : questions avec
// correction immédiate (et pause), puis bilan et correction complète. Affiche l'écran de
// l'étape en cours ; la logique est dans lib/useTrainingSession.ts.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { correctExam } from '../lib/scoring'
import { getCheckedResults, type TrainingProgress } from '../lib/trainingSession'
import { LEVEL_TEST_TOPIC, type TrainingTopic } from '../lib/trainingTopic'
import { useTrainingSession } from '../lib/useTrainingSession'
import type { SeriesItem } from '../types/content'
import { texts } from '../texts'
import { CorrectionScreen } from './CorrectionScreen'
import { ExamFrame } from './ExamFrame'
import { LevelTestSummary } from './LevelTestSummary'
import { PauseSheet } from './PauseSheet'
import { TrainingQuestionScreen } from './TrainingQuestionScreen'
import { TrainingResultScreen } from './TrainingResultScreen'
import { getNewSessionLabel, getTopicExit, getTopicIdentity } from './trainingTopicDisplay'

type TrainingSessionProps = {
  topic: TrainingTopic
  items: SeriesItem[]
  resumeFrom: TrainingProgress | null // null : nouvelle séance
  onNewSession: () => void // relance une séance sur le même sujet
}

export function TrainingSession({ topic, items, resumeFrom, onNewSession }: TrainingSessionProps) {
  const navigate = useNavigate()
  const { questions, state, actions } = useTrainingSession({ topic, items, resumeFrom })
  const [isPaused, setIsPaused] = useState(false)
  const title = texts.trainingTitle(topic)
  const exit = getTopicExit(topic)

  if (state.phase === 'question' || state.phase === 'feedback') {
    const index = state.currentIndex

    function handleRestart() {
      if (window.confirm(texts.pause.restartConfirm)) {
        actions.restart()
        setIsPaused(false)
      }
    }

    return (
      <ExamFrame isQuestion>
        <TrainingQuestionScreen
          displayed={questions[index]}
          number={index + 1}
          total={state.questionCount}
          identity={getTopicIdentity(topic)}
          selected={state.answers[index]}
          isChecked={state.phase === 'feedback'}
          results={getCheckedResults(state, questions)}
          onToggle={actions.toggle}
          onCheck={actions.check}
          onNext={actions.next}
          onPause={() => setIsPaused(true)}
        />
        {isPaused && (
          <PauseSheet
            number={index + 1}
            total={state.questionCount}
            onResume={() => setIsPaused(false)}
            onRestart={handleRestart}
            message={exit.pauseMessage}
            // La séance reste enregistrée : une carte de reprise la proposera
            onQuit={() => navigate(exit.to)}
          />
        )}
      </ExamFrame>
    )
  }

  // Séance terminée : la correction est calculée une seule fois pour le bilan et la correction
  const result = correctExam(questions, state.answers)

  if (state.phase === 'result') {
    const newSessionLabel = getNewSessionLabel(topic) // aucun pour le test de niveau
    return (
      <ExamFrame>
        <TrainingResultScreen
          title={title}
          score={result.score}
          total={state.questionCount}
          onShowCorrection={actions.showCorrection}
          onNewSession={newSessionLabel ? onNewSession : undefined}
          newSessionLabel={newSessionLabel}
          exitTo={exit.to}
          exitLabel={exit.label}
        >
          {topic === LEVEL_TEST_TOPIC && <LevelTestSummary results={result.results} />}
        </TrainingResultScreen>
      </ExamFrame>
    )
  }

  return (
    <ExamFrame>
      <CorrectionScreen
        title={title}
        results={result.results}
        onBack={actions.showResult}
        exitTo={exit.to}
        exitLabel={exit.label}
      />
    </ExamFrame>
  )
}
