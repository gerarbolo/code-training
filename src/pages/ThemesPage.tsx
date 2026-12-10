// Écran Thèmes (F-011, prototype Themes.html) : les 10 thèmes de l'épreuve, numérotés, avec
// leur taux de réussite et les 2 points faibles (F-018) ; toucher un thème lance une séance
// d'entraînement de 20 questions. En haut, s'il y a lieu : la séance en cours, la carte
// « Mes erreurs » (F-012) et la carte « À revoir aujourd'hui » (répétition espacée, F-013).

import { useState } from 'react'
import { CurrentTrainingCard } from '../components/CurrentTrainingCard'
import { ReviewCard } from '../components/ReviewCard'
import { ThemeRow } from '../components/ThemeRow'
import { getMistakeIds } from '../lib/attempt'
import { getQuestionsOfTheme } from '../lib/content'
import { getDueReviewIds } from '../lib/spacedReview'
import { getThemeRates, getWeakThemeIds } from '../lib/themeRates'
import { TRAINING_SIZE } from '../lib/trainingDraw'
import { DUE_REVIEW_TOPIC, MISTAKES_TOPIC } from '../lib/trainingTopic'
import { useAttempts } from '../lib/useAttempts'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './ThemesPage.module.css'

export function ThemesPage() {
  usePageTitle(texts.themesPage.title)
  // Heure lue une fois, à l'ouverture de l'écran (lire l'heure à chaque affichage le rendrait instable)
  const [openedAt] = useState(Date.now)
  // Les cartes de révision n'apparaissent qu'une fois l'historique lu, et s'il y a à revoir
  const attempts = useAttempts() ?? []
  const mistakeCount = getMistakeIds(attempts).length
  const dueCount = getDueReviewIds(attempts, openedAt).length
  const rates = getThemeRates(attempts)
  const weakThemeIds = getWeakThemeIds(rates)

  return (
    <section>
      <CurrentTrainingCard />
      {mistakeCount > 0 && (
        <ReviewCard
          topic={MISTAKES_TOPIC}
          eyebrow={texts.mistakes.eyebrow}
          title={texts.mistakes.title}
          details={texts.mistakes.details(mistakeCount)}
          actionLabel={texts.mistakes.review}
        />
      )}
      {dueCount > 0 && (
        <ReviewCard
          topic={DUE_REVIEW_TOPIC}
          eyebrow={texts.dueReview.eyebrow}
          title={texts.dueReview.title}
          details={texts.dueReview.details(dueCount)}
          actionLabel={texts.dueReview.review}
        />
      )}
      <h1>{texts.themesPage.title}</h1>
      <p>{texts.themesPage.intro(TRAINING_SIZE)}</p>
      <p className={styles.hint}>{texts.themesPage.ratesHint}</p>
      <ul className={styles.list}>
        {rates.map((rate, index) => (
          <li key={rate.themeId}>
            <ThemeRow
              themeId={rate.themeId}
              number={index + 1}
              questionCount={getQuestionsOfTheme(rate.themeId).length}
              rate={rate}
              isWeak={weakThemeIds.includes(rate.themeId)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
