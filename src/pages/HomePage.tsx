// Page d'accueil : présente l'app ; propose de reprendre l'examen en cours (s'il y en a un) ;
// montre la date d'examen et le rythme conseillé (F-020) ; propose le test de niveau (F-014)
// et de commencer un examen : Série 01, une autre série ou un examen aléatoire ; montre le
// parcours guidé en 10 étapes (F-049) ; mène aux Repères et conseils du cahier (F-021, F-022) ;
// rappelle en bas que l'app n'est pas une banque officielle (F-045).

import { Link } from 'react-router'
import { ButtonLink } from '../components/ButtonLink'
import { CurrentExamCard } from '../components/CurrentExamCard'
import { ExamDateCard } from '../components/ExamDateCard'
import { GuidedPath } from '../components/GuidedPath'
import { LevelTestCard } from '../components/LevelTestCard'
import { getAllSeries, questionCount } from '../lib/content'
import { RANDOM_EXAM_ID } from '../lib/examSubject'
import { PASS_MARK } from '../lib/scoring'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './HomePage.module.css'

export function HomePage() {
  // Accueil : le nom de l'app seul
  usePageTitle(null)
  return (
    <section>
      <CurrentExamCard />
      <ExamDateCard />
      <LevelTestCard />
      <h1>{texts.home.title}</h1>
      <p>{texts.home.intro(PASS_MARK)}</p>
      <p className={styles.summary}>
        {texts.home.contentSummary(questionCount, getAllSeries().length)}
      </p>
      <GuidedPath />
      <div className={styles.actions}>
        <ButtonLink to="/examen/S01" variant="go">
          {texts.home.startFirstSeries}
        </ButtonLink>
        <ButtonLink to={`/examen/${RANDOM_EXAM_ID}`} variant="secondary">
          {texts.home.startRandomExam}
        </ButtonLink>
        <ButtonLink to="/series" variant="secondary">
          {texts.home.seeAllSeries}
        </ButtonLink>
        <ButtonLink to="/reperes" variant="secondary">
          {texts.guide.open}
        </ButtonLink>
      </div>
      <p className={styles.disclaimer}>
        {texts.sources.homeDisclaimer}{' '}
        <Link to="/sources" className={`text-button ${styles.disclaimerLink}`}>
          {texts.sources.open}
        </Link>
      </p>
    </section>
  )
}
