// Déroulé complet d'un examen (série ou aléatoire) : questions avec le chrono choisi, puis résultat,
// puis correction. Affiche l'écran de l'étape en cours ; la logique est dans lib/useExamSession.ts.
// L'avancement est enregistré pour être repris ; le résultat sera gardé dans l'historique en M1.5.

import { useNavigate } from 'react-router'
import { hasFreeNavigation } from '../lib/examSession'
import type { ExamSubject } from '../lib/examSubject'
import { clearSavedExam } from '../lib/savedExam'
import { correctExam } from '../lib/scoring'
import { useExamSession, type ExamStart } from '../lib/useExamSession'
import { texts } from '../texts'
import { CorrectionScreen } from './CorrectionScreen'
import { ExamFrame } from './ExamFrame'
import { QuestionScreen } from './QuestionScreen'
import { ResultScreen } from './ResultScreen'

type ExamSessionProps = {
  subject: ExamSubject // série du cahier ou examen aléatoire
  start: ExamStart // nouvel examen (avec son chrono) ou reprise
}

export function ExamSession({ subject, start }: ExamSessionProps) {
  const navigate = useNavigate()
  const { questions, state, actions } = useExamSession(subject, start)

  // Abandon volontaire (F-010) : l'examen enregistré est effacé
  function handleQuit() {
    if (window.confirm(texts.exam.quitConfirm)) {
      clearSavedExam()
      navigate('/series')
    }
  }

  // Mode 30 min : terminer avant la fin du temps, en signalant les questions sans réponse
  function handleFinish() {
    const unanswered = state.answers.filter((letters) => letters.length === 0).length
    if (window.confirm(texts.exam.finishConfirm(unanswered))) {
      actions.finish()
    }
  }

  if (state.phase === 'question') {
    const index = state.currentIndex
    return (
      <ExamFrame isQuestion>
        <QuestionScreen
          displayed={questions[index]}
          number={index + 1}
          total={state.questionCount}
          secondsLeft={state.secondsLeft}
          selected={state.answers[index]}
          isFreeNavigation={hasFreeNavigation(state.timerMode)}
          onToggle={actions.toggle}
          onValidate={actions.validate}
          onPrevious={() => actions.goTo(index - 1)}
          onNext={() => actions.goTo(index + 1)}
          onFinish={handleFinish}
          onQuit={handleQuit}
        />
      </ExamFrame>
    )
  }

  // Examen terminé : la correction est calculée une seule fois pour les deux écrans
  const examResult = correctExam(questions, state.answers)
  const title = texts.examTitle(subject.seriesNo)

  if (state.phase === 'result') {
    return (
      <ExamFrame>
        <ResultScreen
          title={title}
          score={examResult.score}
          total={state.questionCount}
          unansweredCount={examResult.unansweredCount}
          advice={subject.advice}
          onShowCorrection={actions.showCorrection}
        />
      </ExamFrame>
    )
  }

  return (
    <ExamFrame>
      <CorrectionScreen title={title} results={examResult.results} onBack={actions.showResult} />
    </ExamFrame>
  )
}
