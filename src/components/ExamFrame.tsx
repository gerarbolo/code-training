// Cadre des écrans d'examen : colonne centrée, sans en-tête ni onglets, pour rester
// concentré. Fond crème pendant les questions (prototype), sable ensuite.

import type { ReactNode } from 'react'
import styles from './ExamFrame.module.css'

type ExamFrameProps = {
  isQuestion?: boolean // vrai pendant une question : fond crème
  children: ReactNode
}

export function ExamFrame({ isQuestion = false, children }: ExamFrameProps) {
  return (
    <div className={isQuestion ? `${styles.page} ${styles.question}` : styles.page}>
      <div className={styles.content}>{children}</div>
    </div>
  )
}
