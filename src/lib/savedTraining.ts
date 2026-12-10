// Séance d'entraînement en cours enregistrée sur l'appareil (F-050) : quitter depuis la pause,
// fermer l'app ou recharger la page ne la perd pas ; elle est proposée à la reprise sur
// l'écran Thèmes (ou l'Accueil pour le test de niveau). Une seule séance à la fois, quel que
// soit son sujet (lib/trainingTopic.ts), indépendante de l'examen en cours (savedExam.ts).

import type { SeriesItem } from '../types/content'
import { areKnownItems } from './examSubject'
import { isAnswerList, isItemList, parseJsonObject } from './savedChecks'
import { readItem, removeItem, writeItem } from './storage'
import { toTrainingTopic, type TrainingTopic } from './trainingTopic'
import type { TrainingProgress } from './trainingSession'

const STORAGE_KEY = 'code-training.current-training'
// À augmenter si le format change : un ancien enregistrement sera alors ignoré.
// Version 2 (M2.2) : `topic` (sujet de la séance) remplace `themeId`.
const FORMAT_VERSION = 2

export type SavedTraining = TrainingProgress & {
  topic: TrainingTopic // sujet de la séance (lib/trainingTopic.ts)
  items: SeriesItem[] // questions tirées et ordre de leurs réponses
}

/** Enregistre l'avancement de la séance. */
export function saveTraining(saved: SavedTraining): void {
  writeItem(STORAGE_KEY, JSON.stringify({ version: FORMAT_VERSION, ...saved }))
}

/** Séance en cours, ou null s'il n'y en a pas (ou si elle est illisible ou périmée). */
export function loadSavedTraining(): SavedTraining | null {
  const text = readItem(STORAGE_KEY)
  return text === null ? null : parseSavedTraining(text)
}

/** Efface la séance en cours (séance finie, abandonnée ou recommencée autrement). */
export function clearSavedTraining(): void {
  removeItem(STORAGE_KEY)
}

/**
 * Relit un enregistrement et vérifie chaque champ, y compris que les questions existent
 * toujours dans la banque. Renvoie null si quelque chose ne va pas.
 */
export function parseSavedTraining(text: string): SavedTraining | null {
  const record = parseJsonObject(text)
  if (!record) return null

  const { items, phase, currentIndex, answers, startedAt } = record
  const topic = toTrainingTopic(record.topic)
  const isValid =
    record.version === FORMAT_VERSION &&
    topic !== null &&
    (phase === 'question' || phase === 'feedback') &&
    isAnswerList(answers) &&
    isItemList(items) &&
    items.length === answers.length &&
    areKnownItems(items) &&
    Number.isInteger(currentIndex) &&
    (currentIndex as number) >= 0 &&
    (currentIndex as number) < answers.length &&
    typeof startedAt === 'number'
  if (!isValid) return null

  return {
    topic,
    items,
    phase: phase as SavedTraining['phase'],
    currentIndex: currentIndex as number,
    answers,
    startedAt,
  }
}
