// Revoir un examen passé ou une séance d'entraînement (adresse /historique/<identifiant>,
// F-015) : son résultat ou son bilan, puis sa correction, recalculés à partir des réponses
// enregistrées dans l'historique.

import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { ButtonLink } from '../components/ButtonLink'
import { CorrectionScreen } from '../components/CorrectionScreen'
import { ExamFrame } from '../components/ExamFrame'
import { LevelTestSummary } from '../components/LevelTestSummary'
import { MessageScreen } from '../components/MessageScreen'
import { ResultScreen } from '../components/ResultScreen'
import { TrainingResultScreen } from '../components/TrainingResultScreen'
import { getAttemptReview, type Attempt } from '../lib/attempt'
import { getSeriesById } from '../lib/content'
import { loadAttempt } from '../lib/history'
import { correctExam } from '../lib/scoring'
import { LEVEL_TEST_TOPIC, getAttemptTopic } from '../lib/trainingTopic'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'

export function AttemptPage() {
  const { attemptId = '' } = useParams()
  // undefined : lecture en cours ; null : examen introuvable
  const [attempt, setAttempt] = useState<Attempt | null | undefined>(undefined)
  const [isShowingCorrection, setIsShowingCorrection] = useState(false)
  // Titre d'onglet : nom de l'examen ou de la séance revus (« Historique » pendant la lecture)
  usePageTitle(
    attempt ? texts.attemptTitle(attempt, getAttemptTopic(attempt)) : texts.history.title,
  )

  useEffect(() => {
    let isCurrent = true // évite de mettre à jour un écran déjà quitté
    loadAttempt(attemptId).then((loaded) => {
      if (isCurrent) setAttempt(loaded)
    })
    return () => {
      isCurrent = false
    }
  }, [attemptId])

  if (attempt === undefined) {
    return <ExamFrame>{null}</ExamFrame>
  }
  if (attempt === null) {
    return (
      <MessageScreen title={texts.history.notFound}>
        <ButtonLink to="/historique" variant="secondary">
          {texts.history.backToHistory}
        </ButtonLink>
      </MessageScreen>
    )
  }

  // Même calcul qu'à la fin de l'examen (lib/scoring.ts), à partir des réponses enregistrées
  const { questions, answers } = getAttemptReview(attempt)
  const examResult = correctExam(questions, answers)
  const topic = getAttemptTopic(attempt)
  const title = texts.attemptTitle(attempt, topic)

  return (
    <ExamFrame>
      {isShowingCorrection && (
        <CorrectionScreen
          title={title}
          results={examResult.results}
          onBack={() => setIsShowingCorrection(false)}
          exitTo="/historique"
          exitLabel={texts.history.backToHistory}
        />
      )}
      {/* Bilan d'entraînement (sans « Nouvelle séance » : on revoit une séance passée) */}
      {!isShowingCorrection && attempt.kind === 'training' && (
        <TrainingResultScreen
          title={title}
          score={examResult.score}
          total={attempt.total}
          onShowCorrection={() => setIsShowingCorrection(true)}
          exitTo="/historique"
          exitLabel={texts.history.backToHistory}
        >
          {topic === LEVEL_TEST_TOPIC && <LevelTestSummary results={examResult.results} />}
        </TrainingResultScreen>
      )}
      {!isShowingCorrection && attempt.kind === 'exam' && (
        <ResultScreen
          title={title}
          score={examResult.score}
          total={attempt.total}
          unansweredCount={examResult.unansweredCount}
          advice={getSeriesById(attempt.examId)?.conseil ?? null}
          exitTo="/historique"
          exitLabel={texts.history.backToHistory}
          onShowCorrection={() => setIsShowingCorrection(true)}
        />
      )}
    </ExamFrame>
  )
}
