// Liste des 80 séries du cahier ; chacune mène à son examen. En haut : l'examen en cours
// (s'il y en a un), puis la carte « Nouvel examen » pour un examen aléatoire.
// Une série déjà passée porte un badge avec son meilleur score (F-016) : vert « ✓ 37/40 »
// si elle a été réussie au moins une fois, neutre « Faite · 31/40 » sinon.

import { Link } from 'react-router'
import { CurrentExamCard } from '../components/CurrentExamCard'
import { NewExamCard } from '../components/NewExamCard'
import { SeriesBadge } from '../components/SeriesBadge'
import { getBestResults } from '../lib/attempt'
import { getAllSeries } from '../lib/content'
import { useAttempts } from '../lib/useAttempts'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './SeriesListPage.module.css'

export function SeriesListPage() {
  usePageTitle(texts.seriesList.title)
  const attempts = useAttempts()
  // Les badges apparaissent dès que l'historique est lu (un instant après l'affichage)
  const bestResults = getBestResults(attempts ?? [])

  return (
    <section>
      <CurrentExamCard />
      <NewExamCard />
      <h1>{texts.seriesList.title}</h1>
      <p>{texts.seriesList.intro}</p>
      <ul className={styles.grid}>
        {getAllSeries().map((series) => {
          const best = bestResults.get(series.id)
          return (
            <li key={series.id}>
              <Link to={`/examen/${series.id}`} className={styles.card}>
                <span className={styles.name}>{texts.seriesList.seriesLabel(series.no)}</span>
                <span className={styles.count}>
                  {texts.seriesList.questionCount(series.questions.length)}
                </span>
                {best && (
                  <span className={styles.badge}>
                    <SeriesBadge best={best} />
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
