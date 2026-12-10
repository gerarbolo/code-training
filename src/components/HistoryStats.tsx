// Tuiles en tête de l'historique, d'après le prototype (Examens.html, Profil.html) : examens
// passés et jours d'entraînement de suite (ronds blancs cerclés de rouge, comme un panneau),
// dernier score et meilleur score (ronds bleu nuit), en damier sur deux lignes.

import { texts } from '../texts'
import styles from './HistoryStats.module.css'

type HistoryStatsProps = {
  examCount: number
  lastScore: number | null // null : aucun examen encore
  bestScore: number
  streakDays: number // jours d'entraînement de suite (lib/progress.ts)
}

export function HistoryStats({ examCount, lastScore, bestScore, streakDays }: HistoryStatsProps) {
  return (
    <dl className={styles.stats}>
      <div className={styles.stat}>
        <dt className={styles.label}>{texts.history.examCount(examCount)}</dt>
        <dd className={`${styles.value} ${styles.ring}`}>{examCount}</dd>
      </div>
      <div className={styles.stat}>
        <dt className={styles.label}>{texts.history.lastScore}</dt>
        <dd className={`${styles.value} ${styles.disc}`}>
          {lastScore ?? (
            <>
              <span aria-hidden="true">{texts.history.noScore}</span>
              <span className="visually-hidden">{texts.history.noScoreLabel}</span>
            </>
          )}
        </dd>
      </div>
      <div className={styles.stat}>
        <dt className={styles.label}>{texts.history.bestScore}</dt>
        <dd className={`${styles.value} ${styles.disc}`}>{bestScore}</dd>
      </div>
      <div className={styles.stat}>
        <dt className={styles.label}>{texts.history.streak(streakDays)}</dt>
        <dd className={`${styles.value} ${styles.ring}`}>{streakDays}</dd>
      </div>
    </dl>
  )
}
