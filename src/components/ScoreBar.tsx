// Barre du score sur l'écran de résultat, avec un repère au seuil de réussite (35).
// Décorative pour les lecteurs d'écran : le score est déjà écrit en toutes lettres au-dessus.

import { PASS_MARK, type Verdict } from '../lib/scoring'
import { texts } from '../texts'
import styles from './ScoreBar.module.css'

type ScoreBarProps = {
  score: number
  total: number
  verdict: Verdict // donne la couleur de la barre (vert, orange ou rouge)
}

export function ScoreBar({ score, total, verdict }: ScoreBarProps) {
  return (
    <div aria-hidden="true">
      <div className={styles.track}>
        <div
          className={`${styles.fill} ${styles[verdict]}`}
          style={{ width: `${(score / total) * 100}%` }}
        />
        <div className={styles.marker} style={{ left: `${(PASS_MARK / total) * 100}%` }} />
      </div>
      <div className={styles.scale}>
        <span>0</span>
        <span>{texts.result.passMark(PASS_MARK)}</span>
      </div>
    </div>
  )
}
