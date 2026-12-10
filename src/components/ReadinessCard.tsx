// Carte « Prêt pour l'examen ? » de l'historique (F-019, M3.3) : pourcentage de préparation
// (moyenne des 5 derniers examens rapportée à 38) avec sa barre, puis la règle du cahier,
// 3 séries différentes à 38/40 ou plus parmi les 10 derniers examens. Calculs : lib/readiness.ts.

import { READY_SCORE, READY_SERIES_COUNT, READY_WINDOW, type Readiness } from '../lib/readiness'
import { texts } from '../texts'
import { Pill } from './Pill'
import styles from './ReadinessCard.module.css'

/** `readiness` vaut null tant qu'aucun examen n'a été passé. */
export function ReadinessCard({ readiness }: { readiness: Readiness | null }) {
  if (readiness === null) {
    return <p className={styles.card}>{texts.readiness.noExam}</p>
  }
  const { percent, averageScore, averageCount, total, qualifying, isReady } = readiness
  return (
    <div className={styles.card}>
      <p className={styles.percentLine}>
        <span className={styles.percent}>{texts.percent(percent)}</span>{' '}
        {texts.readiness.percentCaption}
      </p>
      {/* Barre décorative : le pourcentage est écrit juste au-dessus */}
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
      <p>{texts.readiness.average(averageScore, total, averageCount, READY_SCORE)}</p>

      <p className={styles.seriesLine}>
        <SeriesDots count={qualifying.length} />
        {/* Au-delà de 3 séries, on affiche « 3 sur 3 » (pas « 4 sur 3 ») */}
        {texts.readiness.seriesProgress(
          Math.min(qualifying.length, READY_SERIES_COUNT),
          READY_SERIES_COUNT,
          READY_SCORE,
          total,
        )}
      </p>
      {qualifying.length > 0 && (
        <>
          <p className={styles.listTitle}>{texts.readiness.qualifyingTitle}</p>
          <ul className={styles.list}>
            {qualifying.map((exam) => (
              <li key={exam.id}>
                {texts.readiness.qualifyingItem(
                  texts.examTitle(exam.seriesNo),
                  exam.score,
                  exam.total,
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {isReady ? (
        <div className={styles.verdict}>
          <Pill tone="success" icon="✓">
            {texts.readiness.ready}
          </Pill>
          <p>{texts.readiness.readyDetails(READY_SERIES_COUNT, READY_WINDOW)}</p>
        </div>
      ) : (
        <p className={styles.verdict}>
          {texts.readiness.notReady(READY_SERIES_COUNT - qualifying.length, READY_WINDOW)}
        </p>
      )}
    </div>
  )
}

/** Ronds pleins pour les séries réussies, vides pour celles qui manquent (décoratif). */
function SeriesDots({ count }: { count: number }) {
  const dots = Array.from({ length: READY_SERIES_COUNT }, (_, index) => index < count)
  return (
    <span className={styles.dots} aria-hidden="true">
      {dots.map((isFilled, index) => (
        <span key={index} className={isFilled ? styles.dotFilled : styles.dot} />
      ))}
    </span>
  )
}
