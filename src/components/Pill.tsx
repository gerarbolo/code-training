// Petite pastille d'état, d'après l'historique du prototype : « ✓ Réussi », « ✕ Échoué »,
// « Faite · 31/40 ». L'icône double la couleur (jamais la couleur seule) ; `label` permet
// de donner aux lecteurs d'écran une phrase complète à la place du texte affiché.

import type { ReactNode } from 'react'
import styles from './Pill.module.css'

type PillProps = {
  tone: 'success' | 'danger' | 'neutral' // vert (réussi), rouge (échoué), neutre (fait)
  icon?: string // ex. « ✓ » ou « ✕ », caché aux lecteurs d'écran
  label?: string // texte lu par les lecteurs d'écran, s'il diffère du texte affiché
  children: ReactNode
}

export function Pill({ tone, icon, label, children }: PillProps) {
  return (
    <span className={`${styles.pill} ${styles[tone]}`}>
      <span aria-hidden={label ? true : undefined}>
        {icon && <span aria-hidden="true">{icon} </span>}
        {children}
      </span>
      {label && <span className="visually-hidden">{label}</span>}
    </span>
  )
}
