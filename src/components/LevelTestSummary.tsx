// Bilan du test de niveau (F-014), sous le score : le conseil de départ (le thème le plus
// faible, avec un bouton pour s'y entraîner ; ou, sans aucune erreur, passer un examen
// blanc), puis le score de chacun des 10 thèmes, du plus faible au plus fort.

import { getRecommendedTheme, getThemeScores } from '../lib/levelTest'
import { THEME_IDS } from '../lib/content'
import type { QuestionResult } from '../lib/scoring'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'
import { InfoPanel } from './InfoPanel'
import { ThemeNumber } from './ThemeNumber'
import { TrainingLink } from './TrainingLink'
import styles from './LevelTestSummary.module.css'

export function LevelTestSummary({ results }: { results: QuestionResult[] }) {
  const scores = getThemeScores(results)
  const recommended = getRecommendedTheme(scores)

  return (
    <>
      {recommended ? (
        <InfoPanel
          eyebrow={texts.levelTest.adviceEyebrow}
          title={texts.levelTest.adviceTitle(texts.themes[recommended.themeId])}
          details={texts.levelTest.adviceDetails(recommended.correct, recommended.total)}
        >
          <TrainingLink topic={recommended.themeId}>{texts.levelTest.adviceAction}</TrainingLink>
        </InfoPanel>
      ) : (
        <InfoPanel
          eyebrow={texts.levelTest.adviceEyebrow}
          title={texts.levelTest.allGoodTitle}
          details={texts.levelTest.allGoodDetails}
        >
          <ButtonLink to="/series">{texts.levelTest.allGoodAction}</ButtonLink>
        </InfoPanel>
      )}

      <h2 className={`section-title ${styles.title}`}>{texts.levelTest.themesTitle}</h2>
      <ul className={styles.list}>
        {scores.map(({ themeId, correct, total }) => (
          <li key={themeId} className={styles.row}>
            <ThemeNumber number={THEME_IDS.indexOf(themeId) + 1} />
            <span className={styles.name}>{texts.themes[themeId]}</span>
            <span className={styles.score}>
              <span aria-hidden="true">{texts.levelTest.themeScore(correct, total)}</span>
              <span className="visually-hidden">
                {texts.levelTest.themeScoreLabel(correct, total)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
