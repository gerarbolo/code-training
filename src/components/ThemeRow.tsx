// Une ligne de l'écran Thèmes (prototype, Themes.html) : numéro, nom, nombre de questions,
// et le taux de réussite du thème (F-018) avec sa barre ; les 2 thèmes les plus faibles ont
// une barre rouge **et** la mention « Point faible » (jamais la couleur seule). Toute la ligne
// lance une séance d'entraînement sur le thème.

import type { ThemeRate } from '../lib/themeRates'
import { MIN_ANSWERS_FOR_RATE } from '../lib/themeRates'
import type { ThemeId } from '../types/content'
import { texts } from '../texts'
import { ThemeNumber } from './ThemeNumber'
import { TrainingLink } from './TrainingLink'
import styles from './ThemeRow.module.css'

type ThemeRowProps = {
  themeId: ThemeId
  number: number // 1 à 10, ordre officiel
  questionCount: number // questions du thème dans la banque
  rate: ThemeRate
  isWeak: boolean // un des 2 thèmes au taux le plus bas
}

export function ThemeRow({ themeId, number, questionCount, rate, isWeak }: ThemeRowProps) {
  const { percent, answered } = rate
  // Entre 1 et 4 réponses : on dit combien il en faut pour un premier taux
  const isStarting = percent === null && answered > 0

  return (
    <TrainingLink topic={themeId} className={styles.row}>
      <ThemeNumber number={number} />
      <span className={styles.texts}>
        <span className={styles.heading}>
          <span className={styles.name}>{texts.themes[themeId]}</span>
          {percent !== null && <span className={styles.percent}>{texts.percent(percent)}</span>}
        </span>
        <span className={styles.details}>
          {texts.themesPage.questionCount(questionCount)}
          {isStarting && ` · ${texts.themesPage.rateSoon(answered, MIN_ANSWERS_FOR_RATE)}`}
          {isWeak && (
            <>
              {' · '}
              <strong className={styles.weak}>{texts.themesPage.weak}</strong>
            </>
          )}
        </span>
        {percent !== null && (
          <span className={styles.track} aria-hidden="true">
            <span
              className={`${styles.fill} ${isWeak ? styles.fillWeak : ''}`}
              style={{ width: `${percent}%` }}
            />
          </span>
        )}
      </span>
    </TrainingLink>
  )
}
