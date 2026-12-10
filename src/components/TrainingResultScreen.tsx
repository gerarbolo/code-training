// Bilan d'une séance d'entraînement : nombre de bonnes réponses et d'erreurs, puis voir la
// correction, relancer une séance sur le même sujet (si `onNewSession`) ou sortir (`exitTo`).
// Pas de verdict « feu vert » : le seuil de 35/40 ne concerne que l'examen.
// `children` : contenu en plus sous le score (détail par thème du test de niveau).

import type { ReactNode } from 'react'
import { useFocusOnChange } from '../lib/useFocusOnChange'
import { texts } from '../texts'
import { Button } from './Button'
import { ButtonLink } from './ButtonLink'
import { ScreenHeader } from './ScreenHeader'
import styles from './TrainingResultScreen.module.css'

type TrainingResultScreenProps = {
  title: string // ex. « Entraînement · Premiers secours »
  score: number
  total: number
  onShowCorrection: () => void
  onNewSession?: () => void // absent pour une séance revue depuis l'historique
  newSessionLabel?: string // « Nouvelle séance sur ce thème » ou « Nouvelle révision »
  exitTo?: string
  exitLabel?: string
  children?: ReactNode
}

export function TrainingResultScreen({
  title,
  score,
  total,
  onShowCorrection,
  onNewSession,
  newSessionLabel = texts.trainingResult.newSession,
  exitTo = '/themes',
  exitLabel = texts.trainingResult.backToThemes,
  children,
}: TrainingResultScreenProps) {
  const headingRef = useFocusOnChange()
  const errorCount = total - score

  return (
    <section className={styles.screen}>
      <ScreenHeader />
      <p className={styles.title}>{title}</p>
      <h1 ref={headingRef} tabIndex={-1} className={styles.heading}>
        {texts.trainingResult.heading}
      </h1>
      <p className={styles.score}>
        <span className="visually-hidden">{texts.trainingResult.summary(score, total)}</span>
        <span aria-hidden="true">
          <span className={styles.points}>{score}</span>
          <span className={styles.outOf}>/{total}</span>
        </span>
      </p>
      <p className={styles.message}>
        {errorCount === 0
          ? texts.trainingResult.allCorrect
          : texts.trainingResult.errors(errorCount)}
      </p>

      {children}

      <div className={styles.actions}>
        <Button onClick={onShowCorrection}>{texts.trainingResult.seeCorrection}</Button>
        {onNewSession && (
          <Button variant="go" onClick={onNewSession}>
            {newSessionLabel}
          </Button>
        )}
        <ButtonLink to={exitTo} variant="secondary">
          {exitLabel}
        </ButtonLink>
      </div>
    </section>
  )
}
