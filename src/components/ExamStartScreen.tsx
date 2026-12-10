// Écran « Prêt ? » avant un examen (F-004) : rappelle l'examen (série ou aléatoire) et le seuil,
// fait choisir le chrono (le dernier choix est présélectionné) puis lance l'examen.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { TimerMode } from '../lib/examSession'
import { PASS_MARK } from '../lib/scoring'
import { loadTimerMode } from '../lib/timerPreference'
import { useFocusOnChange } from '../lib/useFocusOnChange'
import { texts } from '../texts'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { TimerChoice } from './TimerChoice'
import styles from './ExamStartScreen.module.css'

type ExamStartScreenProps = {
  title: string // « Série 12 » ou « Examen aléatoire »
  description?: string // présentation sous le titre (examen aléatoire)
  questionCount: number
  onStart: (timerMode: TimerMode) => void
}

export function ExamStartScreen({
  title,
  description,
  questionCount,
  onStart,
}: ExamStartScreenProps) {
  const navigate = useNavigate()
  const [timerMode, setTimerMode] = useState(loadTimerMode)
  const headingRef = useFocusOnChange()

  return (
    <section className={styles.screen}>
      <div>
        <IconButton icon="←" label={texts.exam.backToSeries} onClick={() => navigate('/series')} />
      </div>
      <div>
        <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
          {title}
        </h1>
        <p className={styles.summary}>{texts.examStart.summary(questionCount, PASS_MARK)}</p>
        {description && <p className={styles.description}>{description}</p>}
      </div>

      <TimerChoice legend={texts.examStart.timerLegend} value={timerMode} onChange={setTimerMode} />

      <div className={styles.footer}>
        <Button variant="go" onClick={() => onStart(timerMode)}>
          {texts.examStart.start}
        </Button>
      </div>
    </section>
  )
}
