// Ce qui change à l'écran selon le sujet d'une séance (lib/trainingTopic.ts) : en-tête des
// questions, message de révision vide, bouton de relance, sortie et message de pause. Un thème et les révisions
// ramènent à l'écran Thèmes ; le test de niveau, lancé depuis l'Accueil, y ramène.

import { THEME_IDS } from '../lib/content'
import { REVIEW_INTERVALS_DAYS } from '../lib/spacedReview'
import {
  DUE_REVIEW_TOPIC,
  LEVEL_TEST_TOPIC,
  MISTAKES_TOPIC,
  getTopicThemeId,
  type TrainingTopic,
} from '../lib/trainingTopic'
import { texts } from '../texts'
import type { TrainingIdentity } from './TrainingHeading'

/** En-tête des questions : numéro et nom du thème, ou symbole et nom de la séance. */
export function getTopicIdentity(topic: TrainingTopic): TrainingIdentity {
  if (topic === MISTAKES_TOPIC) {
    const { badge, kicker, title } = texts.mistakes
    return { badge, kicker, label: title }
  }
  if (topic === DUE_REVIEW_TOPIC) {
    const { badge, kicker, label } = texts.dueReview
    return { badge, kicker, label }
  }
  if (topic === LEVEL_TEST_TOPIC) {
    const { badge, kicker, label } = texts.levelTest
    return { badge, kicker: kicker(THEME_IDS.length), label }
  }
  const themeNumber = THEME_IDS.indexOf(topic) + 1
  return {
    badge: themeNumber,
    kicker: texts.training.kicker(themeNumber),
    label: texts.themes[topic],
  }
}

/** Message quand une révision n'a rien à proposer (seule une révision peut être vide). */
export function getEmptyReviewMessage(topic: TrainingTopic) {
  if (topic === DUE_REVIEW_TOPIC) {
    return {
      title: texts.dueReview.empty,
      details: texts.dueReview.emptyDetails(REVIEW_INTERVALS_DAYS),
    }
  }
  return { title: texts.mistakes.empty, details: texts.mistakes.emptyDetails }
}

/**
 * Libellé du bouton qui relance une séance au bilan ; undefined pour le test de niveau, qui
 * n'a pas ce bouton (son bilan conseille un thème à la place).
 */
export function getNewSessionLabel(topic: TrainingTopic): string | undefined {
  if (topic === LEVEL_TEST_TOPIC) return undefined
  return getTopicThemeId(topic) === null
    ? texts.trainingResult.newReview
    : texts.trainingResult.newSession
}

/** Où revenir en quittant la séance, et le texte de la fenêtre de pause. */
export function getTopicExit(topic: TrainingTopic) {
  if (topic === LEVEL_TEST_TOPIC) {
    return { to: '/', label: texts.levelTest.backHome, pauseMessage: texts.pause.messageHome }
  }
  return {
    to: '/themes',
    label: texts.trainingResult.backToThemes,
    pauseMessage: texts.pause.message,
  }
}
