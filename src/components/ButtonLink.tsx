// Lien présenté comme un bouton (ex. « Commencer la Série 01 »).
// C'est un vrai lien <a> : il fonctionne au clavier et avec un lecteur d'écran.

import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './ButtonLink.module.css'

type ButtonLinkProps = {
  to: string // adresse de destination dans l'app, ex. "/series"
  // « go » : bouton vert pour démarrer (comme un feu vert) ; « secondary » : contour simple
  variant?: 'go' | 'secondary'
  children: ReactNode
  onClick?: (event: MouseEvent) => void // ex. demander confirmation (TrainingLink)
}

export function ButtonLink({ to, variant = 'go', children, onClick }: ButtonLinkProps) {
  return (
    <Link to={to} className={`${styles.button} ${styles[variant]}`} onClick={onClick}>
      {children}
    </Link>
  )
}
