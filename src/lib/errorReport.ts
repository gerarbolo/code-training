// Signaler une erreur (F-025, M4.4) : prépare un e-mail déjà rédigé (destinataire, objet,
// message avec la question) que l'app e-mail de l'appareil ouvre ; l'utilisateur ajoute son
// commentaire et l'envoie lui-même. Pas de serveur (choix de l'utilisateur du 2026-12-10).

import type { Question } from '../types/content'

// Adresse qui reçoit les signalements : le seul endroit à remplir, ex. 'signalements@exemple.fr'.
// Tant qu'elle vaut null, le bouton « Signaler une erreur » n'est pas affiché (adresse à fournir
// par l'utilisateur ; elle sera visible par les personnes qui signalent une erreur).
export const REPORT_EMAIL: string | null = null

// Textes de l'e-mail, fournis par src/texts.ts (pour rester traduisibles)
export type ReportTexts = {
  subject: (questionId: string) => string
  body: (questionId: string, position: string, statement: string) => string
}

/**
 * Adresse « mailto: » qui ouvre l'e-mail de signalement d'une question.
 * Entrées : l'adresse du destinataire, la question, sa place telle que l'utilisateur l'a vue
 * (ex. « Question 12 sur 40 ») et les textes. Renvoie null si aucune adresse n'est configurée.
 */
export function buildReportHref(
  email: string | null,
  question: Question,
  position: string,
  reportTexts: ReportTexts,
): string | null {
  if (email === null) return null
  const subject = reportTexts.subject(question.id)
  const body = reportTexts.body(question.id, position, question.statement)
  // encodeURIComponent : les accents, espaces, « & », « ? » et retours à la ligne de l'énoncé
  // ne doivent pas couper l'adresse ; les retours à la ligne deviennent %0A, compris partout.
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
