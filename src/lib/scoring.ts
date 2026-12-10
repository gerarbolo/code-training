// Réponses aux questions : cocher une lettre, corriger, calculer le score.
// Fonctions pures (sans affichage), communes à l'examen, à l'entraînement et à la correction.

import type { DisplayedQuestion } from './content'
import type { Letter } from '../types/content'

/** Score minimal pour réussir l'examen (F-006) : 35 bonnes réponses sur 40. */
export const PASS_MARK = 35

/** En dessous de ce score, le verdict passe de « feu orange » à « feu rouge ». */
export const ORANGE_MARK = 30

/** Verdict affiché sur l'écran de résultat : feu vert, orange ou rouge. */
export type Verdict = 'green' | 'orange' | 'red'

/**
 * Indique si une réponse est juste.
 * Barème officiel : 1 point seulement si TOUTES les bonnes réponses sont cochées
 * et AUCUNE mauvaise. Une réponse vide (temps écoulé) est donc fausse.
 */
export function isAnswerCorrect(selected: Letter[], correct: Letter[]): boolean {
  if (selected.length !== correct.length) {
    return false
  }
  return correct.every((letter) => selected.includes(letter))
}

/**
 * Coche ou décoche `letter` pour la question `index` (plusieurs réponses possibles) ;
 * renvoie la nouvelle liste des réponses. Même règle pour l'examen et l'entraînement.
 */
export function toggleAnswer(answers: Letter[][], index: number, letter: Letter): Letter[][] {
  const current = answers[index]
  const updated = current.includes(letter)
    ? current.filter((existing) => existing !== letter)
    : [...current, letter].sort() // ordre A→D, plus lisible dans la correction
  return answers.map((letters, answerIndex) => (answerIndex === index ? updated : letters))
}

/** Correction d'une question de l'examen. */
export type QuestionResult = {
  number: number // numéro affiché, de 1 à 40
  displayed: DisplayedQuestion
  selected: Letter[] // lettres cochées (vide si le temps s'est écoulé)
  isCorrect: boolean
}

/** Correction complète d'un examen : score, questions sans réponse, détail par question. */
export type ExamResult = {
  score: number
  unansweredCount: number
  results: QuestionResult[]
}

/**
 * Corrige un examen terminé. C'est le SEUL endroit où l'on calcule le résultat :
 * l'écran de résultat, la correction (et plus tard l'historique) l'utilisent tous.
 * `answers[i]` = lettres cochées pour la question `questions[i]`.
 */
export function correctExam(questions: DisplayedQuestion[], answers: Letter[][]): ExamResult {
  const results = questions.map((displayed, index) => ({
    number: index + 1,
    displayed,
    selected: answers[index],
    isCorrect: isAnswerCorrect(answers[index], displayed.correctLetters),
  }))
  return {
    score: results.filter((result) => result.isCorrect).length,
    unansweredCount: results.filter((result) => result.selected.length === 0).length,
    results,
  }
}

/** Verdict selon le score : vert si réussi (≥ 35), orange si proche (30 à 34), rouge sinon. */
export function getVerdict(score: number): Verdict {
  if (score >= PASS_MARK) {
    return 'green'
  }
  if (score >= ORANGE_MARK) {
    return 'orange'
  }
  return 'red'
}

/**
 * État d'une réponse proposée, dans la correction :
 * - checkedCorrect : cochée et juste
 * - checkedWrong : cochée mais fausse
 * - missed : bonne réponse que l'utilisateur n'a pas cochée
 * - neutral : ni cochée ni juste
 */
export type OptionStatus = 'checkedCorrect' | 'checkedWrong' | 'missed' | 'neutral'

export function getOptionStatus(
  letter: Letter,
  selected: Letter[],
  correct: Letter[],
): OptionStatus {
  const isChecked = selected.includes(letter)
  const isCorrect = correct.includes(letter)
  if (isChecked && isCorrect) return 'checkedCorrect'
  if (isChecked) return 'checkedWrong'
  if (isCorrect) return 'missed'
  return 'neutral'
}
