// Une réponse proposée, dans la correction : juste cochée, fausse cochée,
// bonne réponse oubliée, ou neutre. L'état est donné par une icône ET un texte
// pour les lecteurs d'écran, jamais par la couleur seule (CLAUDE.md, section 5).

import type { OptionStatus } from '../lib/scoring'
import type { Letter } from '../types/content'
import { texts } from '../texts'
import styles from './CorrectionOption.module.css'

type CorrectionOptionProps = {
  letter: Letter
  text: string
  status: OptionStatus
}

// Icône affichée selon l'état : ✓ pour une bonne réponse (cochée ou oubliée), ✕ pour une erreur
const ICONS: Record<OptionStatus, string> = {
  checkedCorrect: '✓',
  checkedWrong: '✕',
  missed: '✓',
  neutral: '',
}

export function CorrectionOption({ letter, text, status }: CorrectionOptionProps) {
  const statusText = texts.correction.optionStatus[status]
  return (
    <li className={`${styles.option} ${styles[status]}`}>
      <span className={styles.letter}>{letter}</span>
      <span className={styles.text}>
        {text}
        {statusText && <span className="visually-hidden"> — {statusText}</span>}
      </span>
      <span className={styles.icon} aria-hidden="true">
        {ICONS[status]}
      </span>
    </li>
  )
}
