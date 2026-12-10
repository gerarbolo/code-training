// Parcours guidé en 10 étapes (F-049, M3.5), d'après l'écran Parcours du prototype : une étape
// par thème, dans l'ordre des thèmes ; l'examen blanc est débloqué à l'étape 8. Choix de
// l'utilisateur du 2026-12-09 : une étape est faite dès qu'une séance d'entraînement sur son
// thème est terminée, quel que soit le score. Les 80 séries restent toujours libres d'accès.
// Rien n'est stocké : tout vient de l'historique.

import type { ThemeId } from '../types/content'
import type { Attempt } from './attempt'
import { THEME_IDS } from './content'

/** Étape à laquelle l'examen blanc est débloqué (les 7 premières sont faites). */
export const EXAM_UNLOCK_STEP = 8

export type PathStep = {
  number: number // 1 à 10, comme le numéro du thème
  themeId: ThemeId
  isDone: boolean // au moins une séance terminée sur ce thème
}

export type PathProgress = {
  steps: PathStep[] // les 10 étapes, dans l'ordre
  current: PathStep | null // première étape pas encore faite ; null quand tout est fait
  stepsBeforeExam: number // étapes 1 à 7 qui restent à faire
  isExamUnlocked: boolean
}

/** Avancement du parcours d'après l'historique (examens et séances mêlés). */
export function getPathProgress(attempts: Attempt[]): PathProgress {
  // Seules les séances par thème ont un thème (`themeId`) : examens, révisions et test de
  // niveau n'en ont pas, ils ne valident donc aucune étape
  const doneThemeIds = new Set(attempts.map((attempt) => attempt.themeId))
  const steps = THEME_IDS.map((themeId, index) => ({
    number: index + 1,
    themeId,
    isDone: doneThemeIds.has(themeId),
  }))
  const stepsBeforeExam = steps.slice(0, EXAM_UNLOCK_STEP - 1).filter((step) => !step.isDone).length
  return {
    steps,
    current: steps.find((step) => !step.isDone) ?? null,
    stepsBeforeExam,
    isExamUnlocked: stepsBeforeExam === 0,
  }
}
