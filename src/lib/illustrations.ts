// Schémas faits pour l'app (F-034, M4.5) : 9 questions de situation illustrées par un dessin
// (public/images/schemas/Qxxxx.svg). Le schéma montre la situation de l'énoncé, jamais la
// réponse ; il s'affiche aussi pendant l'examen. Les panneaux, eux, viennent du cahier
// (champ `image` des questions).

// Questions illustrées, choisies le 2026-12-10 : voyants, marquages, feux, intersections
export const ILLUSTRATED_QUESTION_IDS = [
  'Q0004', // voyant de température moteur
  'Q0176', // voyant de freinage
  'Q0217', // voyant de pression d'huile
  'Q0328', // ligne mixte
  'Q0252', // cycliste et ligne continue
  'Q0085', // feu rouge et flèche orange clignotante
  'Q0271', // passage à niveau, feu rouge clignotant
  'Q0204', // carrefour à sens giratoire
  'Q0344', // intersection sans signalisation
] as const

export type IllustratedQuestionId = (typeof ILLUSTRATED_QUESTION_IDS)[number]

/** Vrai si la question a un schéma. */
export function isIllustrated(questionId: string): questionId is IllustratedQuestionId {
  return (ILLUSTRATED_QUESTION_IDS as readonly string[]).includes(questionId)
}

/** Adresse du schéma d'une question, ex. "/images/schemas/Q0004.svg". */
export function illustrationPath(questionId: IllustratedQuestionId): string {
  return `/images/schemas/${questionId}.svg`
}
