// Une ligne de l'historique (F-015) : nom de l'examen, date et chrono, réussi ou échoué,
// score. Une séance d'entraînement (M2.1) porte l'étiquette « Entraînement » à la place
// de réussi / échoué. Toute la ligne est un lien vers son bilan et sa correction.

import { Link } from 'react-router'
import type { Attempt } from '../lib/attempt'
import { getAttemptTopic } from '../lib/trainingTopic'
import { texts } from '../texts'
import { AttemptOutcomePill } from './AttemptOutcomePill'
import styles from './HistoryItem.module.css'

export function HistoryItem({ attempt }: { attempt: Attempt }) {
  const date = texts.history.date(attempt.finishedAt)
  // Le chrono n'a de sens que pour un examen (l'entraînement n'en a pas)
  const details =
    attempt.kind === 'training'
      ? date
      : texts.history.details(date, texts.examStart.timerModes[attempt.timerMode].label)
  return (
    <Link to={`/historique/${attempt.id}`} className={styles.item}>
      <span className={styles.texts}>
        <span className={styles.title}>
          {texts.attemptTitle(attempt, getAttemptTopic(attempt))}
        </span>
        <span className={styles.details}>{details}</span>
      </span>
      {/* À droite : score, et dessous réussi / échoué ou « Entraînement » */}
      <span className={styles.outcome}>
        <span className={styles.score}>
          <span aria-hidden="true">{texts.history.score(attempt.score, attempt.total)}</span>
          <span className="visually-hidden">
            {texts.history.scoreLabel(attempt.score, attempt.total)}
          </span>
        </span>
        <AttemptOutcomePill attempt={attempt} />
      </span>
    </Link>
  )
}
