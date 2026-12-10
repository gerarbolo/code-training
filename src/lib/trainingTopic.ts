// Sujet d'une séance d'entraînement : un des 10 thèmes (F-011), la révision des erreurs
// (F-012), les questions à revoir aujourd'hui (répétition espacée, F-013) ou le test de
// niveau (F-014). Il sert d'adresse (/entrainement/secours, /entrainement/erreurs,
// /entrainement/a-revoir, /entrainement/test-niveau) et est gardé avec la séance en cours.

import type { ThemeId } from '../types/content'
import type { Attempt } from './attempt'
import { THEME_IDS } from './content'

/** Sujet « révision des erreurs » : les questions ratées, tous thèmes confondus. */
export const MISTAKES_TOPIC = 'erreurs'

/** Sujet « à revoir aujourd'hui » : les questions arrivées à leur date de rappel. */
export const DUE_REVIEW_TOPIC = 'a-revoir'

/** Sujet « test de niveau » : 4 questions par thème, puis un conseil de départ. */
export const LEVEL_TEST_TOPIC = 'test-niveau'

/** Sujets qui ne sont pas un thème : révisions et test de niveau. */
const OTHER_TOPICS = [MISTAKES_TOPIC, DUE_REVIEW_TOPIC, LEVEL_TEST_TOPIC] as const

export type TrainingTopic = ThemeId | (typeof OTHER_TOPICS)[number]

/** Sujet correspondant à `value` (adresse, enregistrement), ou null s'il est inconnu. */
export function toTrainingTopic(value: unknown): TrainingTopic | null {
  const known = [...THEME_IDS, ...OTHER_TOPICS]
  return known.find((topic) => topic === value) ?? null
}

/** Thème de la séance ; null pour une révision ou le test de niveau. */
export function getTopicThemeId(topic: TrainingTopic): ThemeId | null {
  return THEME_IDS.find((themeId) => themeId === topic) ?? null
}

/** Identifiant de la séance dans l'historique : « theme-secours », ou le sujet (« erreurs »…). */
export function getTopicExamId(topic: TrainingTopic): string {
  const themeId = getTopicThemeId(topic)
  return themeId === null ? topic : `theme-${themeId}`
}

/** Sujet d'une séance de l'historique (thème, ou identifiant d'une révision) ; null pour un examen. */
export function getAttemptTopic(attempt: Attempt): TrainingTopic | null {
  if (attempt.kind === 'exam') return null
  return attempt.themeId ?? toTrainingTopic(attempt.examId)
}
