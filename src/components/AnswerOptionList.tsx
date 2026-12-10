// Réponses à cocher d'une question (examen et entraînement) : une ou plusieurs possibles,
// regroupées sous une légende lue par les lecteurs d'écran.

import type { DisplayedQuestion } from '../lib/content'
import type { Letter } from '../types/content'
import { texts } from '../texts'
import { AnswerOption } from './AnswerOption'
import styles from './AnswerOptionList.module.css'

type AnswerOptionListProps = {
  options: DisplayedQuestion['options'] // dans l'ordre d'affichage
  selected: Letter[] // lettres cochées
  onToggle: (letter: Letter) => void
}

export function AnswerOptionList({ options, selected, onToggle }: AnswerOptionListProps) {
  return (
    <fieldset className={styles.list}>
      <legend className="visually-hidden">{texts.exam.answersLabel}</legend>
      {options.map((option) => (
        <AnswerOption
          key={option.letter}
          letter={option.letter}
          text={option.text}
          checked={selected.includes(option.letter)}
          onToggle={onToggle}
        />
      ))}
    </fieldset>
  )
}
