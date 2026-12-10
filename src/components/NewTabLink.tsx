// Lien qui s'ouvre dans un nouvel onglet : sources officielles (sites extérieurs) et, depuis une
// correction, l'écran « Sources et limites ». Ainsi la correction ou la séance en cours reste
// ouverte dans l'app (une correction d'examen n'existe qu'à l'écran, elle serait perdue).

import type { ReactNode } from 'react'
import { texts } from '../texts'
import styles from './NewTabLink.module.css'

type NewTabLinkProps = {
  href: string // adresse extérieure (https://…) ou de l'app (/sources)
  children: ReactNode
}

export function NewTabLink({ href, children }: NewTabLinkProps) {
  return (
    // noreferrer : le site ouvert ne sait pas d'où l'on vient et ne peut pas agir sur l'app
    <a href={href} target="_blank" rel="noreferrer" className={styles.link}>
      {children}
      <span aria-hidden="true"> ↗</span>
      <span className="visually-hidden"> {texts.sources.newTab}</span>
    </a>
  )
}
