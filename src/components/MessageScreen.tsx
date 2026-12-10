// Écran de message simple, en plein écran : un titre, une phrase éventuelle et un ou
// plusieurs boutons (ex. « Aucune erreur à revoir », « Cette série n'existe pas »).

import type { ReactNode } from 'react'
import styles from './MessageScreen.module.css'

type MessageScreenProps = {
  title: string
  details?: string
  children: ReactNode // boutons, ex. <ButtonLink to="/themes">Retour aux thèmes</ButtonLink>
}

export function MessageScreen({ title, details, children }: MessageScreenProps) {
  return (
    <section className={styles.screen}>
      <h1>{title}</h1>
      {details && <p>{details}</p>}
      <div className={styles.actions}>{children}</div>
    </section>
  )
}
