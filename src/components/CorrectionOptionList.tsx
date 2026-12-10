// Réponses corrigées d'une question (correction complète et entraînement après « Vérifier ») :
// chacune avec son état (bonne réponse cochée, mauvaise cochée, bonne oubliée).

import type { DisplayedQuestion } from '../lib/content'
import { getOptionStatus } from '../lib/scoring'
import type { Letter } from '../types/content'
import { CorrectionOption } from './CorrectionOption'
// Même liste que les réponses à cocher : rien ne bouge au moment de « Vérifier »
import styles from './AnswerOptionList.module.css'

type CorrectionOptionListProps = {
  options: DisplayedQuestion['options'] // dans l'ordre d'affichage
  selected: Letter[] // lettres cochées
  correctLetters: Letter[]
}

export function CorrectionOptionList({
  options,
  selected,
  correctLetters,
}: CorrectionOptionListProps) {
  return (
    <ul className={styles.list}>
      {options.map((option) => (
        <CorrectionOption
          key={option.letter}
          letter={option.letter}
          text={option.text}
          status={getOptionStatus(option.letter, selected, correctLetters)}
        />
      ))}
    </ul>
  )
}
