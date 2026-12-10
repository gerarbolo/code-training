// Une réponse à cocher pendant l'examen (lettre + texte).
// C'est une vraie case à cocher, cachée visuellement : clavier (Espace) et lecteurs
// d'écran fonctionnent comme pour n'importe quelle case. Plusieurs réponses peuvent être cochées.

import type { Letter } from '../types/content'
import styles from './AnswerOption.module.css'

type AnswerOptionProps = {
  letter: Letter
  text: string
  checked: boolean
  onToggle: (letter: Letter) => void
}

export function AnswerOption({ letter, text, checked, onToggle }: AnswerOptionProps) {
  return (
    <label className={`${styles.option} ${checked ? styles.checked : ''}`}>
      <input
        type="checkbox"
        className="visually-hidden"
        checked={checked}
        onChange={() => onToggle(letter)}
      />
      <span className={styles.inner}>
        <span className={styles.letter}>{letter}</span>
        <span className={styles.text}>{text}</span>
        {/* Coche visible en plus du fond bleu : l'état ne dépend pas de la couleur seule */}
        {checked && (
          <span className={styles.tick} aria-hidden="true">
            ✓
          </span>
        )}
      </span>
    </label>
  )
}
