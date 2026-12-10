// Deux cases chiffrées sous le résultat : nombre de fautes et de questions sans réponse.

import { texts } from '../texts'
import styles from './ResultStats.module.css'

type ResultStatsProps = {
  faults: number // questions fausses, y compris celles sans réponse
  unansweredCount: number // questions validées vides (temps écoulé)
}

export function ResultStats({ faults, unansweredCount }: ResultStatsProps) {
  return (
    <dl className={styles.stats}>
      <div className={styles.stat}>
        <dt className={styles.label}>{texts.result.faults(faults)}</dt>
        <dd className={styles.value}>{faults}</dd>
      </div>
      <div className={styles.stat}>
        <dt className={styles.label}>{texts.result.unanswered}</dt>
        <dd className={styles.value}>{unansweredCount}</dd>
      </div>
    </dl>
  )
}
