// Date (et lieu facultatif) de l'examen du code, saisis sur l'Accueil (F-020, M3.4), et
// rythme de révision conseillé selon les jours restants. Choix de l'utilisateur du
// 2026-12-09 : rythme par étapes. C'est un conseil de l'app : le cahier n'en donne pas.
// Enregistré sur l'appareil (localStorage), comme le dernier chrono choisi.

import { startOfDayPlus } from './dates'
import { parseJsonObject } from './savedChecks'
import { readItem, removeItem, writeItem } from './storage'

const STORAGE_KEY = 'code-training.exam-date'

/** Longueur maximale du lieu (ex. « centre de Lyon 3e »). */
export const PLACE_MAX_LENGTH = 60

export type ExamDate = {
  date: string // jour de l'examen, « AAAA-MM-JJ » (format du champ date du navigateur)
  place: string // lieu, chaîne vide s'il n'est pas indiqué
}

// Erreur de saisie de la date : absente (ou jour inexistant), ou déjà passée
export type DateError = 'missing' | 'past'

// Étapes du rythme conseillé, de la plus lointaine à l'examen passé
export type RevisionPhase = 'longTerm' | 'month' | 'lastWeek' | 'eve' | 'today' | 'past'

/** Jour « AAAA-MM-JJ » transformé en date (minuit, heure de l'appareil), ou null s'il n'existe pas. */
export function parseDay(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!match) return null
  const [year, month, day] = match.slice(1).map(Number)
  const date = new Date(year, month - 1, day)
  // Un 30 février deviendrait un 2 mars : on le refuse
  const exists =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  return exists ? date : null
}

/** Jour de `timestamp` au format « AAAA-MM-JJ » (ex. la date minimale du champ). */
export function formatDay(timestamp: number): string {
  const date = new Date(timestamp)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/**
 * Erreur de la date saisie dans le formulaire, ou null si elle est acceptée : il faut un jour
 * qui existe, à partir d'aujourd'hui (`today`, « AAAA-MM-JJ »).
 */
export function getDateError(date: string, today: string): DateError | null {
  if (!parseDay(date)) return 'missing'
  // Deux jours « AAAA-MM-JJ » valides se comparent comme du texte (année, puis mois, puis jour)
  if (date < today) return 'past'
  return null
}

/** Jours du calendrier entre aujourd'hui et le jour `date` (0 : aujourd'hui, négatif : passé). */
export function getDaysUntil(date: Date, now: number): number {
  const dayLength = 24 * 60 * 60 * 1000
  // Arrondi : un jour de changement d'heure dure 23 h ou 25 h
  return Math.round((date.getTime() - startOfDayPlus(now, 0)) / dayLength)
}

/**
 * Étape du rythme conseillé selon les jours restants : plus de 30 jours, de 8 à 30,
 * la dernière semaine (2 à 7), la veille, le jour même, puis l'examen passé.
 */
export function getRevisionPhase(daysLeft: number): RevisionPhase {
  if (daysLeft < 0) return 'past'
  if (daysLeft === 0) return 'today'
  if (daysLeft === 1) return 'eve'
  if (daysLeft <= 7) return 'lastWeek'
  if (daysLeft <= 30) return 'month'
  return 'longTerm'
}

/** Date d'examen lue dans `text` (JSON enregistré), ou null si elle est absente ou abîmée. */
export function parseExamDate(text: string): ExamDate | null {
  const data = parseJsonObject(text)
  if (!data || typeof data.date !== 'string' || typeof data.place !== 'string') return null
  if (!parseDay(data.date)) return null
  return cleanExamDate({ date: data.date, place: data.place })
}

/** Date d'examen enregistrée sur l'appareil, ou null. */
export function loadExamDate(): ExamDate | null {
  const text = readItem(STORAGE_KEY)
  return text === null ? null : parseExamDate(text)
}

/** Date telle qu'elle sera enregistrée et affichée : lieu sans espaces autour, 60 caractères au plus. */
export function cleanExamDate(examDate: ExamDate): ExamDate {
  return { date: examDate.date, place: examDate.place.trim().slice(0, PLACE_MAX_LENGTH) }
}

/** Enregistre la date ; sans effet si le navigateur refuse (lib/storage.ts). */
export function saveExamDate(examDate: ExamDate): void {
  writeItem(STORAGE_KEY, JSON.stringify(cleanExamDate(examDate)))
}

/** Efface la date enregistrée. */
export function clearExamDate(): void {
  removeItem(STORAGE_KEY)
}
