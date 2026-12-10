// Historique des examens et des séances d'entraînement terminés, gardé dans le navigateur
// (IndexedDB, via idb-keyval) : il reste après la fermeture de l'app, sans compte (F-015,
// F-026). Une fiche par examen ou séance, rangée sous son identifiant (lib/attempt.ts).

import { createStore, get, set, values } from 'idb-keyval'
import type { Attempt } from './attempt'

// Base « code-training », rangement « attempts » : séparé d'éventuelles autres données
const attemptStore = createStore('code-training', 'attempts')

/**
 * Enregistre un examen terminé. Enregistrer deux fois le même examen remplace la fiche
 * (même identifiant) : pas de doublon si l'écran est redessiné.
 */
export async function saveAttempt(attempt: Attempt): Promise<void> {
  try {
    await set(attempt.id, attempt, attemptStore)
  } catch (error) {
    // Stockage refusé (navigation privée stricte…) : l'examen reste affiché, mais pas gardé
    console.error('Historique : examen non enregistré', error)
  }
}

/** Tous les examens enregistrés, du plus récent au plus ancien ([] si l'historique est illisible). */
export async function loadAttempts(): Promise<Attempt[]> {
  try {
    const all = await values<Attempt>(attemptStore)
    return all
      .filter(isKnownFormat)
      .map(withDefaults)
      .sort((first, second) => second.finishedAt - first.finishedAt)
  } catch (error) {
    console.error('Historique : lecture impossible', error)
    return []
  }
}

/** Un examen enregistré par son identifiant, ou null s'il n'existe pas. */
export async function loadAttempt(attemptId: string): Promise<Attempt | null> {
  try {
    const attempt = await get<Attempt>(attemptId, attemptStore)
    return attempt && isKnownFormat(attempt) ? withDefaults(attempt) : null
  } catch (error) {
    console.error('Historique : lecture impossible', error)
    return null
  }
}

/** Fiches d'avant M2.1 : sans `kind` ni `themeId`, ce sont des examens. */
function withDefaults(attempt: Attempt): Attempt {
  return { ...attempt, kind: attempt.kind ?? 'exam', themeId: attempt.themeId ?? null }
}

/** Ignore les fiches d'un format inconnu (version future ou donnée abîmée). */
function isKnownFormat(attempt: Attempt): boolean {
  return attempt?.version === 1 && Array.isArray(attempt.answers)
}

/**
 * Demande au navigateur de protéger les données de l'app (audit n°05, BUG-03). Sans cela,
 * l'historique est rangé « au mieux » : Chrome peut l'effacer de lui-même si le téléphone manque
 * de place, et c'est la seule copie de la progression (pas de compte). Une fois accordée, la
 * protection empêche cet effacement automatique ; vider les données du navigateur efface tout.
 * Chrome décide seul, sans fenêtre (une app installée l'obtient plus facilement) ; Firefox, lui,
 * pose la question une fois. Renvoie vrai si les données sont protégées.
 */
export async function protectStoredData(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false // navigateur ancien : rien à demander
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch (error) {
    console.error('Stockage : protection impossible', error)
    return false
  }
}
