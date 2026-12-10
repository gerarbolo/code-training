// Accès au contenu du cahier : charge les fichiers JSON de src/data/ et fournit
// des fonctions simples pour retrouver une série ou une question.
// Les composants passent toujours par ce fichier, jamais directement par les JSON.

import conseilsData from '../data/conseils.json'
import questionsData from '../data/questions.json'
import reperesData from '../data/reperes.json'
import seriesData from '../data/series.json'
import sourcesData from '../data/sources.json'
import type {
  GuideSection,
  Letter,
  OfficialSource,
  Question,
  Series,
  SeriesItem,
  SourcesPage,
  ThemeId,
} from '../types/content'

// Les JSON sont générés par tools/parse.mjs, qui vérifie leur contenu :
// on peut donc leur appliquer directement nos types.
const questions = questionsData as Question[]
const allSeries = seriesData as Series[]
const keyPoints = reperesData as GuideSection[]
const studyTips = conseilsData as GuideSection[]
const sourcesPage = sourcesData as SourcesPage

/** Les 6 fiches « Repères essentiels » du cahier (p. 3), dans l'ordre du cahier (F-021). */
export function getKeyPoints(): GuideSection[] {
  return keyPoints
}

/** Les 5 conseils du mode d'emploi du cahier (p. 2), dans l'ordre du cahier (F-022). */
export function getStudyTips(): GuideSection[] {
  return studyTips
}

/** Les 9 sources officielles du cahier (p. 6), dans l'ordre du cahier (F-024). */
export function getOfficialSources(): OfficialSource[] {
  return sourcesPage.sources
}

/** La note « Sources et limites » du cahier (p. 6), mot pour mot (F-045). */
export function getSourcesNote(): string {
  return sourcesPage.note
}

/** Toutes les questions, indexées par identifiant pour un accès rapide. */
const questionsById = new Map(questions.map((question) => [question.id, question]))

/** Les quatre lettres de réponse, dans l'ordre d'affichage. */
export const LETTERS: Letter[] = ['A', 'B', 'C', 'D']

/** Nombre de questions uniques dans la banque. */
export const questionCount = questions.length

/** Les 10 thèmes, dans l'ordre de l'épreuve (numéros 1 à 10 de l'écran Thèmes, Docs/CONTENU.md). */
export const THEME_IDS: ThemeId[] = [
  'circulation',
  'conducteur',
  'route',
  'usagers',
  'notions',
  'secours',
  'vehicule',
  'mecanique',
  'securite',
  'environnement',
]

/** Les questions de la banque d'un thème (tirages par thème). */
export function getQuestionsOfTheme(themeId: ThemeId): Question[] {
  return questions.filter((question) => question.theme === themeId)
}

/** Les 30 questions de la banque qui montrent un panneau (lexique des panneaux, M4.2). */
export function getSignQuestions(): Question[] {
  return questions.filter((question) => question.image !== null)
}

/** Vrai si la banque contient une question avec cet identifiant ("Q0001"). */
export function hasQuestion(questionId: string): boolean {
  return questionsById.has(questionId)
}

/** Les 80 séries, dans l'ordre du cahier. */
export function getAllSeries(): Series[] {
  return allSeries
}

/** Une série par son identifiant ("S01"), ou undefined si elle n'existe pas. */
export function getSeriesById(seriesId: string): Series | undefined {
  return allSeries.find((series) => series.id === seriesId)
}

/** Une question de la banque par son identifiant ("Q0001"). */
function getQuestionById(questionId: string): Question | undefined {
  return questionsById.get(questionId)
}

/** Une question telle qu'elle s'affiche dans une série précise. */
export type DisplayedQuestion = {
  question: Question
  // Réponses dans l'ordre d'affichage : `letter` est la lettre vue à l'écran,
  // `key` la lettre dans la banque (celle à enregistrer dans la progression).
  options: { letter: Letter; key: Letter; text: string }[]
  correctLetters: Letter[] // bonnes réponses, en lettres affichées
}

/**
 * Prépare une question de série pour l'affichage.
 * Une même question peut apparaître dans plusieurs séries avec ses réponses dans
 * un ordre différent (Docs/CONTENU.md) : on remet les réponses dans l'ordre de
 * la série et on traduit les bonnes réponses en lettres affichées.
 */
export function getDisplayedQuestion(item: SeriesItem): DisplayedQuestion {
  const question = getQuestionById(item.id)
  if (!question) {
    throw new Error(`Question introuvable dans la banque : ${item.id}`)
  }

  const options = item.order.map((key, position) => {
    const option = question.options.find((candidate) => candidate.key === key)
    if (!option) {
      throw new Error(`Réponse ${key} introuvable pour la question ${item.id}`)
    }
    return { letter: LETTERS[position], key, text: option.text }
  })

  const correctLetters = options
    .filter((option) => question.answers.includes(option.key))
    .map((option) => option.letter)

  return { question, options, correctLetters }
}

/**
 * Lettres affichées → lettres de la banque. La progression est toujours enregistrée en lettres
 * de la banque (CLAUDE.md, section 4) : elles ne dépendent pas de l'ordre d'affichage.
 */
export function toBankKeys(displayed: DisplayedQuestion, letters: Letter[]): Letter[] {
  return displayed.options
    .filter((option) => letters.includes(option.letter))
    .map((option) => option.key)
    .sort()
}

/** Lettres de la banque → lettres affichées (pour revoir une correction enregistrée). */
export function fromBankKeys(displayed: DisplayedQuestion, keys: Letter[]): Letter[] {
  return displayed.options
    .filter((option) => keys.includes(option.key))
    .map((option) => option.letter)
}
