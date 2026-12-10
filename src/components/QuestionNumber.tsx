// Numéro de question dans un rond blanc cerclé de rouge,
// comme un panneau de limitation de vitesse (motif du prototype).
// Décoratif : le numéro est aussi donné en texte à côté pour les lecteurs d'écran.

import styles from './QuestionNumber.module.css'

type QuestionNumberProps = {
  number: number
  size?: 'large' | 'small' // grand pendant l'examen, petit dans la correction
}

export function QuestionNumber({ number, size = 'large' }: QuestionNumberProps) {
  return (
    <span className={`${styles.sign} ${styles[size]}`} aria-hidden="true">
      {number}
    </span>
  )
}
