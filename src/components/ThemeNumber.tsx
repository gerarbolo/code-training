// Numéro d'un thème (1 à 10) dans un carré arrondi à liseré blanc, comme un panneau
// (prototype) : bleu nuit dans la liste des thèmes, rouge en tête d'un entraînement, vert pour
// l'étape en cours du parcours.
// Accepte aussi un symbole : « ! », « ↻ » ou « ? » pour les révisions et le test de niveau.

import styles from './ThemeNumber.module.css'

type ThemeNumberProps = {
  number: number | string
  tone?: 'panel' | 'signal' | 'go' // bleu nuit (liste), rouge (entraînement), vert (étape en cours)
}

export function ThemeNumber({ number, tone = 'panel' }: ThemeNumberProps) {
  return (
    <span className={`${styles.plate} ${styles[tone]}`} aria-hidden="true">
      <span className={styles.inner}>{number}</span>
    </span>
  )
}
