// Écran de message simple, en plein écran : un titre, une phrase éventuelle et un ou
// plusieurs boutons (ex. « Aucune erreur à revoir », « Cette série n'existe pas »).

import type { ReactNode } from 'react'
import { useFocusOnChange } from '../lib/useFocusOnChange'
import styles from './MessageScreen.module.css'

type MessageScreenProps = {
  title: string
  details?: string
  children: ReactNode // boutons, ex. <ButtonLink to="/themes">Retour aux thèmes</ButtonLink>
}

export function MessageScreen({ title, details, children }: MessageScreenProps) {
  // Focus sur le titre à l'affichage : le lecteur d'écran annonce le message (audit n°05, BUG-05)
  const headingRef = useFocusOnChange()
  return (
    <section className={styles.screen}>
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      {details && <p>{details}</p>}
      <div className={styles.actions}>{children}</div>
    </section>
  )
}
