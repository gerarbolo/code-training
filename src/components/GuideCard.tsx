// Une fiche de l'écran « Repères et conseils » (F-021, F-022) : un titre et son texte, repris
// mot pour mot du cahier. Carte blanche, comme les autres cartes de l'app.

import styles from './GuideCard.module.css'

type GuideCardProps = {
  title: string
  text: string
}

export function GuideCard({ title, text }: GuideCardProps) {
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.text}>{text}</p>
    </article>
  )
}
