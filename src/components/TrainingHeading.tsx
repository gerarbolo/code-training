// En-tête d'une question d'entraînement : numéro du thème (carré rouge), « ENTRAÎNEMENT ·
// THÈME 6 » et « Premiers secours · 5 bonnes sur 7 » ; pour une révision ou le test de niveau,
// un symbole à la place du numéro (ex. « ! », « RÉVISION DES ERREURS », « Mes erreurs · … »),
// choisi par components/trainingTopicDisplay.ts. Un titre caché « Question 7 sur 20 »
// reçoit le focus à chaque nouvelle question, pour les lecteurs d'écran.

import { useFocusOnChange } from '../lib/useFocusOnChange'
import { texts } from '../texts'
import { ThemeNumber } from './ThemeNumber'
import styles from './TrainingHeading.module.css'

/** Ce qui identifie la séance en tête de chaque question. */
export type TrainingIdentity = {
  badge: number | string // numéro du thème, ou symbole (« ! » erreurs, « ↻ » à revoir, « ? » test)
  kicker: string // ex. « Entraînement · thème 6 »
  label: string // ex. « Premiers secours »
}

type TrainingHeadingProps = {
  number: number // question affichée, de 1 à total
  total: number
  identity: TrainingIdentity
  correctCount: number // bonnes réponses parmi les questions déjà corrigées
  answeredCount: number
}

export function TrainingHeading({
  number,
  total,
  identity,
  correctCount,
  answeredCount,
}: TrainingHeadingProps) {
  const headingRef = useFocusOnChange(number)
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="visually-hidden">
        {texts.training.progressLabel(number, total)}
      </h1>
      <div className={styles.identity}>
        <ThemeNumber number={identity.badge} tone="signal" />
        <div>
          <p className={styles.kicker}>{identity.kicker}</p>
          <p className={styles.theme}>
            {texts.training.score(identity.label, correctCount, answeredCount)}
          </p>
        </div>
      </div>
    </>
  )
}
