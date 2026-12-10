// Test de niveau (F-014) : 40 questions, 4 par thème (même tirage que l'examen aléatoire,
// lib/randomExam.ts), avec la correction après chaque question comme l'entraînement
// (choix de l'utilisateur du 2026-12-09). À la fin : le score de chaque thème, et le thème
// par lequel commencer l'entraînement.

import type { ThemeId } from '../types/content'
import { THEME_IDS } from './content'
import type { QuestionResult } from './scoring'

/** Bonnes réponses d'un thème au test. */
export type ThemeScore = { themeId: ThemeId; correct: number; total: number }

/**
 * Score de chaque thème présent dans `results` (correction du test, lib/scoring.ts),
 * du plus faible au plus fort ; à égalité, dans l'ordre des thèmes de l'épreuve.
 */
export function getThemeScores(results: QuestionResult[]): ThemeScore[] {
  const scores: ThemeScore[] = []
  for (const themeId of THEME_IDS) {
    const ofTheme = results.filter((result) => result.displayed.question.theme === themeId)
    if (ofTheme.length === 0) continue
    const correct = ofTheme.filter((result) => result.isCorrect).length
    scores.push({ themeId, correct, total: ofTheme.length })
  }
  // Tri stable : les thèmes à égalité gardent l'ordre de l'épreuve
  return scores.sort((first, second) => first.correct / first.total - second.correct / second.total)
}

/** Thème conseillé : le plus faible ; null si tous les thèmes sont réussis sans faute. */
export function getRecommendedTheme(scores: ThemeScore[]): ThemeScore | null {
  const weakest = scores[0]
  if (!weakest || weakest.correct === weakest.total) return null
  return weakest
}
