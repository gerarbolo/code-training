// Contrôles du tableau de bord (M3.1, F-017 et F-051) et des taux par thème (M3.2, F-018),
// lancés par tools/check.mjs (npm run check) : examens de la courbe (examens seulement,
// 20 derniers, du plus ancien au plus récent), jours d'entraînement de suite (aujourd'hui ou
// hier, trous, passage à l'heure d'été), taux par thème (toutes les réponses, à partir de 5)
// et les 2 points faibles, indice « prêt pour l'examen » (M3.3, F-019), parcours guidé (M3.5, F-049).

/** Heure locale du `day` mars 2026 à `hour` heures, en ms (heure d'été en France le 29). */
const at = (day, hour = 12) => new Date(2026, 2, day, hour).getTime()

/** Fiche d'historique minimale. */
const fakeAttempt = (kind, finishedAt, score = 30) => ({ kind, finishedAt, score, answers: [] })

/** Courbe : seulement les examens, les 20 derniers, dans l'ordre chronologique. */
export function checkScoreHistory({ progress }, check) {
  const attempts = []
  for (let day = 1; day <= 25; day += 1) {
    attempts.push(fakeAttempt('exam', at(day), day)) // score = numéro du jour
    attempts.push(fakeAttempt('training', at(day, 13)))
  }
  attempts.reverse() // l'historique est lu du plus récent au plus ancien
  const history = progress.getScoreHistory(attempts)
  check(
    history.length === 20 &&
      history.every((attempt) => attempt.kind === 'exam') &&
      history[0].score === 6 &&
      history[19].score === 25,
    'courbe : 20 derniers examens (entraînements exclus), du plus ancien au plus récent',
  )
}

/** Jours de suite : un jour compte avec au moins un examen ou une séance terminés. */
export function checkDayStreak({ progress }, check) {
  const { getDayStreak } = progress
  // Du 27 au 31 mars, avec le passage à l'heure d'été (29 mars) et deux séances le 30
  const attempts = [
    fakeAttempt('training', at(27, 9)),
    fakeAttempt('exam', at(28, 23)),
    fakeAttempt('training', at(29, 0)),
    fakeAttempt('exam', at(30, 8)),
    fakeAttempt('training', at(30, 21)),
    fakeAttempt('exam', at(31, 7)),
    fakeAttempt('exam', at(24)), // avant un trou de deux jours : ne compte pas
  ]
  check(
    getDayStreak(attempts, at(31, 22)) === 5 &&
      getDayStreak(attempts, at(32, 10)) === 5 &&
      getDayStreak(attempts, at(33, 10)) === 0 &&
      getDayStreak([], at(31)) === 0,
    'jours de suite : 5 jours (heure d’été comprise), gardés le lendemain, 0 après un jour sans rien',
  )
}

/** Taux par thème : toutes les réponses comptent, taux à partir de 5, 2 points faibles. */
export function checkThemeRates({ themeRates, content }, check) {
  const { getThemeRates, getWeakThemeIds } = themeRates
  const idsOf = (themeId) => content.getQuestionsOfTheme(themeId).map((question) => question.id)
  const answers = (themeId, results) =>
    results.map((isCorrect, index) => ({ id: idsOf(themeId)[index % 3], isCorrect }))
  const attempts = [
    // Premiers secours : 2 bonnes sur 6 (la même question répondue deux fois compte deux fois)
    { answers: [...answers('secours', [false, false, true, false]), ...answers('route', [true])] },
    {
      answers: [
        ...answers('secours', [true, false]),
        ...answers('route', [true, true, true, true]),
      ],
    },
    // Environnement : 3 sur 6 ; Circulation : 5 sur 5 ; Mécanique : 4 réponses seulement
    { answers: answers('environnement', [true, false, true, false, true, false]) },
    {
      answers: [
        ...answers('circulation', [true, true, true, true, true]),
        ...answers('mecanique', [false, false, false, false]),
      ],
    },
    { answers: [{ id: 'Q9999', isCorrect: false }] }, // absente de la banque : ignorée
  ]
  const rates = getThemeRates(attempts)
  const rateOf = (themeId) => rates.find((rate) => rate.themeId === themeId)
  check(
    rates.length === 10 &&
      rates[0].themeId === 'circulation' &&
      rateOf('secours').percent === 33 &&
      rateOf('secours').answered === 6 &&
      rateOf('route').percent === 100 &&
      rateOf('environnement').percent === 50 &&
      rateOf('mecanique').percent === null &&
      rateOf('mecanique').answered === 4,
    'taux par thème : toutes les réponses comptent, arrondi, pas de taux avant 5 réponses',
  )
  const weak = getWeakThemeIds(rates)
  const routeFiveOfFive = { answers: answers('route', [true, true, true, true, true]) }
  const tied = getWeakThemeIds(getThemeRates([attempts[3], routeFiveOfFive])) // 100 % partout
  const alone = getWeakThemeIds(getThemeRates([attempts[2]]))
  check(
    weak.join() === 'secours,environnement' &&
      tied.join() === 'circulation,route' &&
      alone.length === 0,
    'points faibles : les 2 taux les plus bas ; à égalité, l’ordre des thèmes ; aucun avec un seul thème',
  )
}

/** Indice « prêt » : % des 5 derniers examens, règle du cahier sur les 10 derniers. */
export function checkReadiness({ readiness }, check) {
  const { getReadiness } = readiness
  // Examen n° `order` (plus grand = plus récent), série `examId` ou aléatoire
  const exam = (order, examId, score) => ({
    kind: 'exam',
    id: `${examId}-${order}`,
    examId,
    seriesNo: examId === 'aleatoire' ? null : Number(examId.slice(1)),
    finishedAt: order * 1000,
    score,
    total: 40,
    answers: [],
  })
  const none = getReadiness([{ kind: 'training', finishedAt: 1, score: 20, answers: [] }])
  const attempts = [
    exam(1, 'S01', 40), // 11e plus récent : hors des 10 derniers
    exam(2, 'S07', 38),
    exam(3, 'S07', 39), // même série : comptée une fois, avec 39
    exam(4, 'S02', 30),
    exam(5, 'S03', 31),
    exam(6, 'aleatoire', 38),
    exam(7, 'S04', 37),
    exam(8, 'S05', 30),
    exam(9, 'S06', 32),
    exam(10, 'S08', 34),
    exam(11, 'S09', 36),
    { kind: 'training', id: 't', finishedAt: 12000, score: 20, total: 20, answers: [] },
  ]
  const twoSeries = getReadiness(attempts)
  const withSecondRandom = getReadiness([...attempts, exam(13, 'aleatoire', 40)])
  const perfect = getReadiness([exam(1, 'S01', 40), exam(2, 'S02', 40)])
  check(
    none === null &&
      twoSeries.percent === 89 && // 5 derniers : 37, 30, 32, 34, 36 → 33,8 / 38
      twoSeries.averageScore === 34 &&
      twoSeries.qualifying.map((attempt) => attempt.id).join() === 'aleatoire-6,S07-3' &&
      !twoSeries.isReady &&
      withSecondRandom.isReady &&
      withSecondRandom.qualifying.length === 3 &&
      perfect.percent === 100 &&
      perfect.averageCount === 2,
    'indice prêt : % des 5 derniers (plafonné à 100), 3 séries différentes à 38 parmi les 10 derniers, aléatoires distincts, entraînements exclus',
  )
}

/** Parcours guidé : étapes faites par une séance du thème, étape en cours, examen à l'étape 8. */
export function checkGuidedPath({ guidedPath, content }, check) {
  const { getPathProgress } = guidedPath
  const themeIds = content.THEME_IDS
  const session = (themeId) => ({ kind: 'training', themeId, score: 0, total: 20, answers: [] })
  const empty = getPathProgress([
    { kind: 'exam', themeId: null, score: 40, total: 40, answers: [] },
    { kind: 'training', themeId: null, examId: 'test-niveau', score: 40, total: 40, answers: [] },
  ])
  // Thèmes 1 à 5 et 9 faits (le 9 en avance), avec un score faible : l'étape compte quand même
  const partial = getPathProgress([0, 1, 2, 3, 4, 8].map((index) => session(themeIds[index])))
  const unlocked = getPathProgress(themeIds.slice(0, 7).map(session))
  const finished = getPathProgress(themeIds.map(session))
  check(
    empty.current.number === 1 &&
      empty.stepsBeforeExam === 7 &&
      !empty.isExamUnlocked &&
      partial.current.number === 6 &&
      partial.steps[8].isDone &&
      partial.stepsBeforeExam === 2 &&
      !partial.isExamUnlocked &&
      unlocked.current.number === 8 &&
      unlocked.isExamUnlocked &&
      finished.current === null &&
      finished.steps.every((step) => step.isDone),
    'parcours : étape faite par une séance du thème (tout score), révisions et test exclus, étape en cours, examen débloqué à l’étape 8',
  )
}
