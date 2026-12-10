// Contrôles de l'examen aléatoire (M1.4, F-002), lancés par tools/check.mjs (npm run check) :
// tirage sans doublon, 4 questions par thème, ordre des réponses mélangé, reprise.
// Chaque fonction reçoit les modules de l'app (`app`) et `check(isOk, label)` pour noter un résultat.

const DRAW_COUNT = 10 // critère de fin de M1.4 : 10 tirages de suite

/** Générateur de hasard reproductible (mulberry32) : même graine → même suite de nombres. */
export function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value + 0x6d2b79f5) | 0
    let mixed = Math.imul(value ^ (value >>> 15), 1 | value)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

/** Liste des problèmes d'un tirage : taille, doublons, répartition par thème, ordre des réponses. */
function findDrawProblems(items, { content, randomExam }) {
  const problems = []
  if (items.length !== 40 || randomExam.RANDOM_EXAM_SIZE !== 40) {
    problems.push(`${items.length} questions au lieu de 40`)
  }
  if (new Set(items.map((item) => item.id)).size !== items.length) {
    problems.push('question en double')
  }
  const perTheme = new Map()
  for (const item of items) {
    // getDisplayedQuestion vérifie aussi que la question et ses réponses existent
    const displayed = content.getDisplayedQuestion(item)
    const theme = displayed.question.theme
    perTheme.set(theme, (perTheme.get(theme) ?? 0) + 1)
    if ([...item.order].sort().join('') !== 'ABCD') {
      problems.push(`${item.id} : ordre des réponses invalide`)
    }
    if (displayed.correctLetters.length !== displayed.question.answers.length) {
      problems.push(`${item.id} : bonnes réponses mal converties`)
    }
  }
  const counts = [...perTheme.values()]
  if (perTheme.size !== 10 || counts.some((count) => count !== 4)) {
    problems.push(`répartition par thème : ${counts.join(', ')}`)
  }
  return problems
}

/** Tirage : 10 examens de suite, chacun de 40 questions différentes, 4 par thème. */
export function checkRandomDraw(app, check) {
  const { randomExam } = app
  const draws = Array.from({ length: DRAW_COUNT }, () => randomExam.drawRandomExam())
  const problems = draws.flatMap((items) => findDrawProblems(items, app))
  problems.slice(0, 5).forEach((problem) => console.log(`         ${problem}`))
  check(
    problems.length === 0,
    `aléatoire : ${DRAW_COUNT} tirages, 40 questions différentes chacun, 4 par thème`,
  )

  const signatures = new Set(draws.map((items) => items.map((item) => item.id).join()))
  check(
    signatures.size === DRAW_COUNT,
    `aléatoire : les ${DRAW_COUNT} tirages sont tous différents`,
  )

  // Sur 400 questions tirées, l'ordre A-B-C-D d'origine ne doit sortir que rarement (1 chance sur 24)
  const allItems = draws.flat()
  const keptOrder = allItems.filter((item) => item.order.join('') === 'ABCD').length
  const themesInFirstFour = new Set(
    draws[0].slice(0, 4).map((item) => app.content.getDisplayedQuestion(item).question.theme),
  )
  check(
    keptOrder < allItems.length / 4 && themesInFirstFour.size > 1,
    `aléatoire : réponses mélangées (${keptOrder}/400 dans l’ordre d’origine), thèmes mélangés`,
  )

  const first = randomExam.drawRandomExam(seededRandom(42))
  const second = randomExam.drawRandomExam(seededRandom(42))
  check(
    JSON.stringify(first) === JSON.stringify(second),
    'aléatoire : même graine de hasard → même tirage (tirage vérifiable)',
  )
}

/** Reprise : un examen aléatoire enregistré se retrouve, un enregistrement incohérent est ignoré. */
export function checkRandomResume({ examSubject, randomExam, content }, check) {
  const items = randomExam.drawRandomExam()
  const rebuilt = examSubject.rebuildSubject(examSubject.RANDOM_EXAM_ID, items)
  check(
    rebuilt?.seriesNo === null && rebuilt.advice === null && rebuilt.items === items,
    'aléatoire : examen enregistré retrouvé avec ses questions',
  )

  const unknownQuestion = items.map((item, index) =>
    index === 0 ? { ...item, id: 'Q9999' } : item,
  )
  const badOrder = items.map((item, index) =>
    index === 0 ? { ...item, order: ['A', 'A', 'B', 'C'] } : item,
  )
  const series = content.getSeriesById('S12').questions
  const changedSeries = series.map((item, index) =>
    index === 0 ? { ...item, order: [...item.order].reverse() } : item,
  )
  check(
    examSubject.rebuildSubject(examSubject.RANDOM_EXAM_ID, unknownQuestion) === null &&
      examSubject.rebuildSubject(examSubject.RANDOM_EXAM_ID, badOrder) === null &&
      examSubject.rebuildSubject('S12', changedSeries) === null &&
      examSubject.rebuildSubject('S12', series)?.seriesNo === 12,
    'reprise : question inconnue, ordre faux ou série modifiée → ignoré ; série intacte → retrouvée',
  )
}
