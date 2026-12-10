// Contrôles des liens vers les sources officielles (F-024, M4.3) : combien de questions chaque
// source reçoit, aucune question reliée à deux sources, quelques cas choisis à la main.
// Appelé par tools/check.mjs, qui fournit les modules de l'app et la fonction `check`.

// Questions reliées à chaque source, relues une à une le 2026-12-10 (liste dans Docs/CONTENU.md)
const EXPECTED_COUNTS = {
  'vitesse au volant': 32,
  'Code de la route, art. R412-12': 39,
  'circulation inter-files': 15,
  'contrôle technique M1': 75,
  'équipements obligatoires': 3,
  'arrêt cardiaque': 13,
  'ceinture et siège auto': 29,
  aucune: 294,
}

/** Chaque question a au plus une source ; nombres attendus ; cas limites écartés. */
export function checkQuestionSources({ questionSources, content }, check) {
  const questions = content.THEME_IDS.flatMap((themeId) => content.getQuestionsOfTheme(themeId))
  const counts = {}
  for (const question of questions) {
    const source = questionSources.getQuestionSource(question)
    const key = source === null ? 'aucune' : source.titre
    counts[key] = (counts[key] ?? 0) + 1
  }
  const countsMatch =
    Object.keys(counts).length === Object.keys(EXPECTED_COUNTS).length &&
    Object.entries(EXPECTED_COUNTS).every(([key, count]) => counts[key] === count)
  const noOverlap = questions.every((question) => questionSources.countMatchingRules(question) <= 1)
  const sourceOf = (id) =>
    questionSources.getQuestionSource(questions.find((question) => question.id === id))?.titre ??
    'aucune'
  // Q0071 et Q0161 : la victime respire (pas un arrêt cardiaque) ; Q0088 : posture, pas l'airbag
  // passager ; Q0013 : distance en 1 seconde (Repères du cahier, pas de source)
  const edgeCasesMatch =
    sourceOf('Q0070') === 'vitesse au volant' &&
    sourceOf('Q0010') === 'circulation inter-files' &&
    sourceOf('Q0071') === 'aucune' &&
    sourceOf('Q0161') === 'aucune' &&
    sourceOf('Q0088') === 'aucune' &&
    sourceOf('Q0013') === 'aucune'
  check(
    questions.length === 500 && countsMatch && noOverlap && edgeCasesMatch,
    'sources des corrections : 206 questions reliées à 7 sources (32, 39, 15, 75, 3, 13, 29), aucune à deux sources, cas limites écartés',
  )
}
