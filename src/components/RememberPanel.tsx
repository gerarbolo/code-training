// Encadré « À retenir » après « Vérifier » (prototype, Entrainement.html) : panneau bleu nuit
// à liseré blanc avec le verdict de la question, l'explication du cahier, sa source (F-024)
// et « Signaler une erreur » (F-025).
// Le verdict reçoit le focus à l'apparition, pour être annoncé par les lecteurs d'écran.

import { useFocusOnChange } from '../lib/useFocusOnChange'
import type { Question } from '../types/content'
import { texts } from '../texts'
import { ReportErrorLink } from './ReportErrorLink'
import { SourceLink } from './SourceLink'
import styles from './RememberPanel.module.css'

type RememberPanelProps = {
  isCorrect: boolean
  question: Question
  position: string // ex. « Question 4 sur 20 », repris dans un signalement
}

export function RememberPanel({ isCorrect, question, position }: RememberPanelProps) {
  const verdictRef = useFocusOnChange()
  return (
    <div className="navy-panel">
      <div className={`navy-panel-inner ${styles.inner}`}>
        <h2 ref={verdictRef} tabIndex={-1} className={styles.verdict}>
          <span aria-hidden="true">{isCorrect ? '✓ ' : '✕ '}</span>
          {isCorrect ? texts.training.correct : texts.training.wrong}
        </h2>
        <p className={styles.text}>
          <strong className={styles.label}>{texts.training.remember}</strong> {question.explanation}
        </p>
        <SourceLink question={question} />
        <ReportErrorLink question={question} position={position} />
      </div>
    </div>
  )
}
