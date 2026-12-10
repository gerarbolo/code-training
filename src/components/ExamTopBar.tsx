// Barre du haut pendant une question : bouton Abandonner, avancement dans l'examen
// et chrono (absent en mode « sans chrono »).

import { texts } from '../texts'
import { IconButton } from './IconButton'
import styles from './ExamTopBar.module.css'

type ExamTopBarProps = {
  number: number // question en cours, de 1 à total
  total: number
  secondsLeft: number | null // null : pas de chrono
  onQuit: () => void
}

export function ExamTopBar({ number, total, secondsLeft, onQuit }: ExamTopBarProps) {
  return (
    <div className={styles.topBar}>
      <IconButton icon="✕" label={texts.exam.quit} onClick={onQuit} />
      <div
        className={styles.track}
        role="progressbar"
        aria-label={texts.exam.progressLabel}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={number}
      >
        <div className={styles.fill} style={{ width: `${(number / total) * 100}%` }} />
      </div>
      {/* Chrono discret : il ne clignote pas et n'est pas annoncé chaque seconde */}
      {secondsLeft !== null && (
        <div className={styles.timer} role="timer" aria-label={texts.exam.timerLabel(secondsLeft)}>
          {texts.exam.timerDisplay(secondsLeft)}
        </div>
      )}
    </div>
  )
}
