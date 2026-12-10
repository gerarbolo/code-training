// Bouton d'action, d'après le prototype. Par défaut : fond anthracite, texte en capitales
// (« VALIDER », « VOIR LA CORRECTION »). Variante « go » : vert pour démarrer ;
// « secondary » : simple contour. Pour un lien, utiliser ButtonLink.

import type { ReactNode } from 'react'
import styles from './Button.module.css'

type ButtonProps = {
  onClick?: () => void // facultatif pour le bouton d'envoi d'un formulaire
  type?: 'button' | 'submit' // « submit » : envoie le formulaire (touche Entrée comprise)
  variant?: 'action' | 'go' | 'secondary'
  disabled?: boolean
  children: ReactNode
}

export function Button({
  onClick,
  type = 'button',
  variant = 'action',
  disabled = false,
  children,
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
