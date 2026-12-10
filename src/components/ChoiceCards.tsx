// Liste de cartes à cocher, une seule possible : chrono (F-004), thème et taille du texte (M5.1).
// Ce sont de vrais boutons radio cachés : flèches du clavier et lecteurs d'écran fonctionnent.

import styles from './ChoiceCards.module.css'

export type ChoiceCard<Value extends string> = {
  value: Value
  label: string
  hint: string
}

type ChoiceCardsProps<Value extends string> = {
  legend: string
  /** Nom du groupe de boutons radio : différent pour chaque liste d'une même page. */
  name: string
  choices: readonly ChoiceCard<Value>[]
  value: Value
  onChange: (value: Value) => void
}

export function ChoiceCards<Value extends string>({
  legend,
  name,
  choices,
  value,
  onChange,
}: ChoiceCardsProps<Value>) {
  return (
    <fieldset className={styles.choice}>
      <legend className={styles.legend}>{legend}</legend>
      {choices.map((choice) => {
        const isChecked = choice.value === value
        return (
          <label
            key={choice.value}
            className={`${styles.option} ${isChecked ? styles.checked : ''}`}
          >
            <input
              type="radio"
              name={name}
              className="visually-hidden"
              checked={isChecked}
              onChange={() => onChange(choice.value)}
            />
            <span className={styles.inner}>
              <span className={styles.texts}>
                <span className={styles.label}>{choice.label}</span>
                <span className={styles.hint}>{choice.hint}</span>
              </span>
              {/* Coche visible en plus du fond bleu : l'état ne dépend pas de la couleur seule */}
              {isChecked && (
                <span className={styles.tick} aria-hidden="true">
                  ✓
                </span>
              )}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
