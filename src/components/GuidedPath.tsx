// Parcours guidé sur l'Accueil (F-049, M3.5) : où en est l'utilisateur, la carte de l'étape
// en cours (thème, taux de réussite, « C'est parti »), puis la route des 10 étapes.
// Calculs : lib/guidedPath.ts (étapes) et lib/themeRates.ts (taux du thème).

import { useId } from 'react'
import type { Attempt } from '../lib/attempt'
import { RANDOM_EXAM_ID } from '../lib/examSubject'
import { getPathProgress } from '../lib/guidedPath'
import { RANDOM_EXAM_SIZE } from '../lib/randomExam'
import { READY_SCORE } from '../lib/readiness'
import { getThemeRates, MIN_ANSWERS_FOR_RATE } from '../lib/themeRates'
import type { ThemeId } from '../types/content'
import { useAttempts } from '../lib/useAttempts'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'
import styles from './GuidedPath.module.css'
import { InfoPanel } from './InfoPanel'
import { PathRoad } from './PathRoad'
import { TrainingLink } from './TrainingLink'

/** Ligne « Réussite : 38 % » de la carte, ou « taux après 5 réponses » au début. */
function getRateText(attempts: Attempt[], themeId: ThemeId): string {
  const rate = getThemeRates(attempts).find((themeRate) => themeRate.themeId === themeId)
  if (rate && rate.percent !== null) return texts.path.rate(rate.percent)
  return texts.path.rateSoon(rate?.answered ?? 0, MIN_ANSWERS_FOR_RATE)
}

export function GuidedPath() {
  const titleId = useId()
  const attempts = useAttempts()
  // Historique en cours de lecture : rien à montrer pour un instant
  if (attempts === null) return null

  const { steps, current, stepsBeforeExam, isExamUnlocked } = getPathProgress(attempts)

  return (
    <section className={styles.path} aria-labelledby={titleId}>
      <h2 id={titleId} className="section-title">
        {texts.path.title}
      </h2>
      <p className={styles.summary}>
        {current
          ? texts.path.summary(current.number, steps.length, stepsBeforeExam)
          : texts.path.allDone(steps.length)}
      </p>
      <p className={styles.rule}>{texts.path.rule}</p>

      {current ? (
        <InfoPanel
          eyebrow={texts.path.eyebrow(current.number)}
          title={texts.themes[current.themeId]}
          details={getRateText(attempts, current.themeId)}
        >
          <TrainingLink topic={current.themeId}>{texts.path.start}</TrainingLink>
        </InfoPanel>
      ) : (
        <InfoPanel
          eyebrow={texts.path.doneEyebrow}
          title={texts.path.doneTitle}
          details={texts.path.doneDetails(READY_SCORE, RANDOM_EXAM_SIZE)}
        >
          <ButtonLink to={`/examen/${RANDOM_EXAM_ID}`} variant="go">
            {texts.path.startExam}
          </ButtonLink>
        </InfoPanel>
      )}

      <PathRoad steps={steps} current={current} isExamUnlocked={isExamUnlocked} />
    </section>
  )
}
