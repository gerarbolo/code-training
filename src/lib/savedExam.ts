// Examen en cours enregistré sur l'appareil, pour le reprendre après une interruption
// (F-009) : app fermée, geste « retour », page rechargée, téléphone éteint.
// Un seul examen en cours à la fois. Il est effacé à la fin de l'examen ou à l'abandon.
//
// Choix du localStorage (et non d'IndexedDB, prévu pour l'historique) : il enregistre
// immédiatement, même si l'onglet est fermé juste après une réponse.

import type { SeriesItem } from '../types/content'
import { TIMER_MODES, type ExamProgress } from './examSession'
import { rebuildSubject, type ExamSubject } from './examSubject'
import { isAnswerList, isItemList, parseJsonObject } from './savedChecks'
import { readItem, removeItem, writeItem } from './storage'

const STORAGE_KEY = 'code-training.current-exam'
// À augmenter si le format change : un ancien enregistrement sera alors ignoré.
// Version 2 (M1.4) : ajoute les questions de l'examen (`items`), pour l'examen aléatoire.
// Version 3 (M1.5) : ajoute l'heure de début (`startedAt`), qui identifie l'examen dans l'historique.
const FORMAT_VERSION = 3

export type SavedExam = ExamProgress & {
  examId: string // "S12" ou "aleatoire" (lib/examSubject.ts)
  items: SeriesItem[] // questions tirées et ordre de leurs réponses
}

/** Enregistre l'avancement de l'examen `subject`. */
export function saveExam(subject: ExamSubject, progress: ExamProgress): void {
  const saved = { version: FORMAT_VERSION, examId: subject.id, items: subject.items, ...progress }
  writeItem(STORAGE_KEY, JSON.stringify(saved))
}

/**
 * Examen en cours prêt à être repris, avec ce sur quoi il porte ; null s'il n'y en a pas,
 * s'il est illisible, ou s'il ne correspond plus au contenu de l'app.
 */
export function loadCurrentExam(): { saved: SavedExam; subject: ExamSubject } | null {
  const text = readItem(STORAGE_KEY)
  const saved = text === null ? null : parseSavedExam(text)
  const subject = saved ? rebuildSubject(saved.examId, saved.items) : null
  return saved && subject ? { saved, subject } : null
}

/** Efface l'examen en cours (fin d'examen ou abandon). */
export function clearSavedExam(): void {
  removeItem(STORAGE_KEY)
}

/**
 * Relit un enregistrement et vérifie chaque champ : une donnée abîmée ou d'un ancien
 * format ne doit jamais faire planter l'app. Renvoie null si quelque chose ne va pas.
 */
export function parseSavedExam(text: string): SavedExam | null {
  const record = parseJsonObject(text)
  if (!record) return null

  const { examId, items, timerMode, currentIndex, answers, timeLeftMs, startedAt } = record
  const isValid =
    record.version === FORMAT_VERSION &&
    typeof examId === 'string' &&
    TIMER_MODES.some((mode) => mode === timerMode) &&
    isAnswerList(answers) &&
    isItemList(items) &&
    items.length === answers.length &&
    Number.isInteger(currentIndex) &&
    (currentIndex as number) >= 0 &&
    (currentIndex as number) < answers.length &&
    (timeLeftMs === null || (typeof timeLeftMs === 'number' && timeLeftMs >= 0)) &&
    typeof startedAt === 'number'
  if (!isValid) return null

  return {
    examId,
    items,
    timerMode: timerMode as SavedExam['timerMode'],
    currentIndex: currentIndex as number,
    answers,
    timeLeftMs: timeLeftMs as number | null,
    startedAt,
  }
}
