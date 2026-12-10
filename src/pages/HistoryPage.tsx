// Page Historique (F-015) et tableau de bord (M3.1, choix de l'utilisateur du 2026-12-09),
// dans cet ordre : tuiles (examens passés, dernier et meilleur score, jours de suite), indice
// « prêt pour l'examen » (F-019), courbe des 20 derniers examens (F-017), puis la liste des
// examens et séances terminés sur cet appareil, du plus récent au plus ancien. Chaque ligne
// rouvre le bilan et la correction.

import { useState } from 'react'
import { ButtonLink } from '../components/ButtonLink'
import { HistoryItem } from '../components/HistoryItem'
import { HistoryStats } from '../components/HistoryStats'
import { ReadinessCard } from '../components/ReadinessCard'
import { ScoreChart } from '../components/ScoreChart'
import { getBestScore, getExamAttempts } from '../lib/attempt'
import { MIN_EXAMS_FOR_CHART, getDayStreak, getScoreHistory } from '../lib/progress'
import { getReadiness } from '../lib/readiness'
import { useAttempts } from '../lib/useAttempts'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './HistoryPage.module.css'

export function HistoryPage() {
  usePageTitle(texts.history.title)
  // Heure lue une fois, à l'ouverture de l'écran (lire l'heure à chaque affichage le rendrait instable)
  const [openedAt] = useState(Date.now)
  const attempts = useAttempts()
  const scoreHistory = attempts ? getScoreHistory(attempts) : []

  return (
    <section>
      <h1>{texts.history.title}</h1>

      {attempts === null && <p>{texts.history.loading}</p>}

      {attempts?.length === 0 && (
        <>
          <p>{texts.history.empty}</p>
          <ButtonLink to="/series" variant="secondary">
            {texts.history.emptyAction}
          </ButtonLink>
        </>
      )}

      {attempts && attempts.length > 0 && (
        <>
          <HistoryStats
            examCount={getExamAttempts(attempts).length}
            lastScore={scoreHistory.at(-1)?.score ?? null}
            bestScore={getBestScore(attempts)}
            streakDays={getDayStreak(attempts, openedAt)}
          />
          <h2 className={`section-title ${styles.sectionTitle}`}>{texts.readiness.title}</h2>
          <ReadinessCard readiness={getReadiness(attempts)} />
          <h2 className={`section-title ${styles.sectionTitle}`}>{texts.scoreChart.title}</h2>
          {scoreHistory.length >= MIN_EXAMS_FOR_CHART ? (
            <ScoreChart exams={scoreHistory} />
          ) : (
            <p className={styles.tooFew}>{texts.scoreChart.tooFew(MIN_EXAMS_FOR_CHART)}</p>
          )}
          <h2 className={`section-title ${styles.sectionTitle}`}>{texts.history.listTitle}</h2>
          <ul className={styles.list}>
            {attempts.map((attempt) => (
              <li key={attempt.id}>
                <HistoryItem attempt={attempt} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
