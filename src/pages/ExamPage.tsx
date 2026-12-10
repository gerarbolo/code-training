// Page d'examen (adresse /examen/S01 pour une série, /examen/aleatoire pour un examen aléatoire) :
// - si un examen est en cours à cette adresse, il reprend directement (F-009) ;
// - sinon l'écran « Prêt ? » fait choisir le chrono, puis l'examen commence (F-004) ;
//   pour un examen aléatoire, les 40 questions sont tirées à ce moment-là (F-002) ;
// - une série inconnue affiche un message.

import { useState } from 'react'
import { useParams } from 'react-router'
import { ButtonLink } from '../components/ButtonLink'
import { ExamFrame } from '../components/ExamFrame'
import { ExamSession } from '../components/ExamSession'
import { ExamStartScreen } from '../components/ExamStartScreen'
import { MessageScreen } from '../components/MessageScreen'
import { getSeriesById } from '../lib/content'
import type { TimerMode } from '../lib/examSession'
import {
  RANDOM_EXAM_ID,
  getRandomSubject,
  getSeriesSubject,
  type ExamSubject,
} from '../lib/examSubject'
import { QUESTIONS_PER_THEME, RANDOM_EXAM_SIZE, drawRandomExam } from '../lib/randomExam'
import { clearSavedExam, loadCurrentExam } from '../lib/savedExam'
import { saveTimerMode } from '../lib/timerPreference'
import type { ExamStart } from '../lib/useExamSession'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'

/** Examen lancé depuis l'écran « Prêt ? » : ses questions et son chrono. */
type LaunchedExam = { subject: ExamSubject; start: ExamStart }

export function ExamPage() {
  const { examId = '' } = useParams()
  const isRandom = examId === RANDOM_EXAM_ID
  const series = isRandom ? undefined : getSeriesById(examId)
  const [launched, setLaunched] = useState<LaunchedExam | null>(null)
  // Examen en cours enregistré, lu une seule fois à l'ouverture de l'écran (comme
  // TrainingLauncher, K-009) : l'enregistrement est effacé à la fin de l'examen, et le relire à
  // chaque affichage remplacerait alors le résultat par « Prêt ? » (audit n°05, BUG-07)
  const [currentExam] = useState(loadCurrentExam)
  // Titre d'onglet : nom de l'examen, ou « série introuvable » (message ci-dessous)
  usePageTitle(
    isRandom || series ? texts.examTitle(series ? series.no : null) : texts.exam.unknownSeries,
  )

  if (!isRandom && !series) {
    return (
      <MessageScreen title={texts.exam.unknownSeries}>
        <ButtonLink to="/series" variant="secondary">
          {texts.exam.backToSeries}
        </ButtonLink>
      </MessageScreen>
    )
  }

  // Examen à afficher : celui lancé ici (si l'adresse n'a pas changé), sinon celui à reprendre
  const exam: LaunchedExam | null =
    launched?.subject.id === examId
      ? launched
      : currentExam?.subject.id === examId
        ? { subject: currentExam.subject, start: { resumeFrom: currentExam.saved } }
        : null

  if (exam) {
    // `key` : si on passe d'un examen à un autre, l'examen repart de zéro
    return <ExamSession key={exam.subject.id} subject={exam.subject} start={exam.start} />
  }

  function handleStart(timerMode: TimerMode) {
    // Un seul examen en cours à la fois : en commencer un autre abandonne le précédent
    if (currentExam) {
      const currentTitle = texts.examTitle(currentExam.subject.seriesNo)
      if (!window.confirm(texts.examStart.replaceConfirm(currentTitle))) return
      clearSavedExam()
    }
    saveTimerMode(timerMode)
    const subject = series ? getSeriesSubject(series) : getRandomSubject(drawRandomExam())
    setLaunched({ subject, start: { timerMode } })
  }

  return (
    <ExamFrame>
      <ExamStartScreen
        title={texts.examTitle(series ? series.no : null)}
        description={series ? undefined : texts.examStart.randomDescription(QUESTIONS_PER_THEME)}
        questionCount={series ? series.questions.length : RANDOM_EXAM_SIZE}
        onStart={handleStart}
      />
    </ExamFrame>
  )
}
