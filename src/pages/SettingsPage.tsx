// Écran Réglages (F-039, F-040, F-042, M5.1) : thème, taille du texte et chrono par défaut,
// puis l'aide « Installer l'app » sur iPhone et Android (F-037, M5.2).
// En bas, les liens vers les mentions légales et la confidentialité (F-044, M6.2).
// Ouvert par le lien « Réglages » en haut à droite (choix de l'utilisateur, 2026-12-10).
// Chaque choix s'applique tout de suite et reste enregistré sur l'appareil.

import { useState } from 'react'
import { Link } from 'react-router'
import { ChoiceCards } from '../components/ChoiceCards'
import { TimerChoice } from '../components/TimerChoice'
import {
  changeTextSize,
  changeTheme,
  loadTextSize,
  loadThemeChoice,
  TEXT_SIZES,
  THEME_CHOICES,
  type TextSize,
  type ThemeChoice,
} from '../lib/appearance'
import type { TimerMode } from '../lib/examSession'
import { loadTimerMode, saveTimerMode } from '../lib/timerPreference'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './SettingsPage.module.css'

const themeChoices = THEME_CHOICES.map((choice) => ({
  value: choice,
  ...texts.settings.themes[choice],
}))
const textSizeChoices = TEXT_SIZES.map((size) => ({
  value: size,
  ...texts.settings.textSizes[size],
}))

export function SettingsPage() {
  usePageTitle(texts.settings.title)
  const [theme, setTheme] = useState(loadThemeChoice)
  const [textSize, setTextSize] = useState(loadTextSize)
  const [timerMode, setTimerMode] = useState(loadTimerMode)

  function handleThemeChange(choice: ThemeChoice) {
    changeTheme(choice)
    setTheme(choice)
  }

  function handleTextSizeChange(size: TextSize) {
    changeTextSize(size)
    setTextSize(size)
  }

  // Même réglage que le chrono présélectionné avant un examen (src/lib/timerPreference.ts)
  function handleTimerChange(mode: TimerMode) {
    saveTimerMode(mode)
    setTimerMode(mode)
  }

  return (
    <section>
      <h1>{texts.settings.title}</h1>
      <p className={styles.intro}>{texts.settings.intro}</p>

      <div className={styles.group}>
        <ChoiceCards
          legend={texts.settings.themeLegend}
          name="theme"
          choices={themeChoices}
          value={theme}
          onChange={handleThemeChange}
        />
      </div>

      <div className={styles.group}>
        <ChoiceCards
          legend={texts.settings.textSizeLegend}
          name="text-size"
          choices={textSizeChoices}
          value={textSize}
          onChange={handleTextSizeChange}
        />
      </div>

      <div className={styles.group}>
        <TimerChoice
          legend={texts.settings.timerLegend}
          value={timerMode}
          onChange={handleTimerChange}
        />
        <p className={styles.hint}>{texts.settings.timerHint}</p>
      </div>

      {/* Sur iPhone, le navigateur ne propose aucun bouton « Installer » : on explique le geste */}
      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.settings.installTitle}</h2>
      <p className={styles.installText}>{texts.settings.installIntro}</p>
      {texts.settings.installPlatforms.map((platform) => (
        <div key={platform.name}>
          <h3 className={styles.platform}>{platform.name}</h3>
          <ol className={styles.steps}>
            {platform.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ))}
      <p className={styles.hint}>{texts.settings.installNote}</p>

      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.settings.legalTitle}</h2>
      <ul className={styles.legalLinks}>
        <li>
          <Link to="/mentions-legales">{texts.legal.noticeTitle}</Link>
        </li>
        <li>
          <Link to="/confidentialite">{texts.legal.privacyTitle}</Link>
        </li>
      </ul>
    </section>
  )
}
