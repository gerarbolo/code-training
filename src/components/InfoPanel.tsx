// Panneau bleu nuit à liseré blanc, comme la carte « Nouvel examen » du prototype (Examens.html) :
// petit sur-titre, titre, ligne de détails, puis les boutons passés en `children`.
// Sert aux cartes « Nouvel examen » et « Examen en cours ».

import { useId, type ReactNode } from 'react'
import styles from './InfoPanel.module.css'

type InfoPanelProps = {
  eyebrow: string // sur-titre en capitales, ex. « EXAMEN EN COURS »
  title: string
  details: string // ex. « 40 questions · 4 par thème »
  children: ReactNode // boutons d'action
}

export function InfoPanel({ eyebrow, title, details, children }: InfoPanelProps) {
  const titleId = useId()
  return (
    <section className={`navy-panel ${styles.panel}`} aria-labelledby={titleId}>
      <div className={`navy-panel-inner ${styles.inner}`}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p className={styles.details}>{details}</p>
        {children}
      </div>
    </section>
  )
}
