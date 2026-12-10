// Barre du haut d'un entraînement (prototype, Entrainement.html) : bouton pause,
// un segment par question (vert = juste, rouge = faux, gris = à venir) et « 7/20 ».
// Les segments sont décoratifs : le score est aussi donné en texte (TrainingHeading).

import { texts } from '../texts'
import { IconButton } from './IconButton'
import styles from './TrainingTopBar.module.css'

type TrainingTopBarProps = {
  number: number // question affichée, de 1 à total
  total: number
  results: (boolean | null)[] // par question : juste, faux, ou null si pas encore corrigée
  onPause: () => void
}

export function TrainingTopBar({ number, total, results, onPause }: TrainingTopBarProps) {
  return (
    <div className={styles.topBar}>
      <IconButton icon="⏸" label={texts.training.pause} onClick={onPause} />
      <div className={styles.segments} aria-hidden="true">
        {results.map((result, index) => (
          <span
            key={index}
            className={`${styles.segment} ${
              result === null ? '' : result ? styles.correct : styles.wrong
            }`}
          />
        ))}
      </div>
      <span className={styles.count}>
        <span aria-hidden="true">{texts.training.progress(number, total)}</span>
        <span className="visually-hidden">{texts.training.progressLabel(number, total)}</span>
      </span>
    </div>
  )
}
