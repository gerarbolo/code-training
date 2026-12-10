// Contrôles de l'historique (M1.5, F-015, F-016), lancés par tools/check.mjs (npm run check) :
// heures de début et de fin, fiche d'un examen terminé (réponses en lettres de la banque),
// correction revue identique, meilleurs résultats pour les badges.
// Le rangement dans le navigateur (IndexedDB) est vérifié dans le navigateur, pas ici.

/** Joue un examen en mode 20 s : `chooseLetters(index, displayed)` donne les lettres cochées. */
function playToEnd(examSession, questions, chooseLetters) {
  let now = 1_000_000
  let state = examSession.createExamState(questions.length, 'perQuestion', now)
  questions.forEach((displayed, index) => {
    for (const letter of chooseLetters(index, displayed)) {
      state = examSession.examReducer(state, { type: 'toggle', letter })
    }
    now += 5000
    state = examSession.examReducer(state, { type: 'validate', now })
  })
  return state
}

/** Heure de fin notée à chaque façon de terminer ; heure de début gardée à la reprise. */
export function checkExamTimes({ examSession }, check) {
  const { createExamState, examReducer, getExamProgress, resumeExamState } = examSession
  const global = createExamState(40, 'global', 5000)
  const finished = examReducer(global, { type: 'finish', now: 9000 })
  const timeUp = examReducer(global, { type: 'tick', now: 5000 + 1_800_000 })
  const resumed = resumeExamState(getExamProgress(global, 7000), 999_999)
  check(
    global.startedAt === 5000 &&
      global.finishedAt === null &&
      finished.finishedAt === 9000 &&
      timeUp.finishedAt === 1_805_000 &&
      resumed.startedAt === 5000,
    'historique : heure de fin notée (Terminer, temps écoulé), heure de début gardée à la reprise',
  )
}

/** Fiche d'un examen terminé, puis correction revue depuis l'historique. */
export function checkAttempts(
  { examSession, attempt, content, examSubject, randomExam, scoring },
  check,
) {
  const series = content
    .getAllSeries()
    .find((candidate) => candidate.questions.some((item) => item.order.join('') !== 'ABCD'))
  const subjects = [
    examSubject.getSeriesSubject(series),
    examSubject.getRandomSubject(randomExam.drawRandomExam()),
  ]
  for (const subject of subjects) {
    const questions = subject.items.map(content.getDisplayedQuestion)
    // Juste une question sur deux ; les autres : la lettre affichée en B ; la 40e sans réponse
    const state = playToEnd(examSession, questions, (index, displayed) =>
      index === 39 ? [] : index % 2 === 0 ? displayed.correctLetters : ['B'],
    )
    const source = { kind: 'exam', examId: subject.id, seriesNo: subject.seriesNo, themeId: null }
    const { timerMode, startedAt, finishedAt } = state
    const saved = attempt.createAttempt(
      { ...source, items: subject.items },
      questions,
      state.answers,
      {
        timerMode,
        startedAt,
        finishedAt,
      },
    )
    const expected = scoring.correctExam(questions, state.answers)

    // Lettre affichée en B → lettre de la banque = order[1] (calcul indépendant de l'app)
    const keysOk = saved.answers.every((answer, index) =>
      index === 39
        ? answer.selectedKeys.length === 0
        : index % 2 === 0
          ? answer.selectedKeys.join() === [...questions[index].question.answers].sort().join()
          : answer.selectedKeys.join() === answer.order[1],
    )
    const where = subject.seriesNo === null ? 'aléatoire' : subject.id
    check(
      saved.id === `${subject.id}-${state.startedAt}` &&
        saved.score === expected.score &&
        saved.isPassed === expected.score >= scoring.PASS_MARK &&
        saved.answers.length === 40 &&
        keysOk,
      `historique (${where}) : fiche ${saved.score}/40, réponses en lettres de la banque`,
    )

    // Relu tel qu'IndexedDB le rendrait (copie), la correction doit être identique
    const reloaded = JSON.parse(JSON.stringify(saved))
    const review = attempt.getAttemptReview(reloaded)
    const reviewed = scoring.correctExam(review.questions, review.answers)
    check(
      reviewed.score === expected.score &&
        reviewed.unansweredCount === 1 &&
        JSON.stringify(review.answers) === JSON.stringify(state.answers),
      `historique (${where}) : correction revue identique à celle de fin d’examen`,
    )
  }
}

/**
 * Meilleurs résultats par série (badges) et meilleur score global (tuile de l'historique) ;
 * sans examen, pas de score (« – » à l'écran, audit n°05, BUG-04).
 */
export function checkBestResults({ attempt }, check) {
  const fake = (examId, score) => ({
    kind: 'exam',
    examId,
    score,
    total: 40,
    isPassed: score >= 35,
  })
  // Une séance d'entraînement à 20/20 ne compte ni pour les badges ni pour le meilleur score
  const training = {
    kind: 'training',
    examId: 'theme-secours',
    score: 20,
    total: 20,
    isPassed: false,
  }
  const attempts = [fake('S01', 31), fake('S01', 37), fake('S01', 33), fake('S02', 30), training]
  const best = attempt.getBestResults(attempts)
  check(
    best.get('S01').bestScore === 37 &&
      best.get('S01').isPassed &&
      best.get('S02').bestScore === 30 &&
      !best.get('S02').isPassed &&
      !best.has('S03') &&
      best.size === 2 &&
      attempt.getBestScore(attempts) === 37 &&
      attempt.getBestScore([]) === null &&
      attempt.getBestScore([training]) === null,
    'badges : S01 réussie (meilleur 37), S02 faite (30), S03 sans badge ; meilleur score 37 ; entraînement ignoré ; aucun score sans examen',
  )
}

/**
 * Protection des données (audit n°05, BUG-03), avec un faux `navigator.storage` : déjà protégées,
 * protection accordée ou refusée, navigateur sans cette fonction, erreur du navigateur.
 */
export async function checkStoredDataProtection({ history }, check) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const originalError = console.error
  console.error = () => {} // le cas « erreur » écrit un message attendu : inutile de l'afficher
  const results = []
  let persistCalls = 0
  const fakeStorage = (persisted, granted) => ({
    persisted: async () => persisted,
    persist: async () => {
      persistCalls += 1
      return granted
    },
  })
  const cases = [
    fakeStorage(true, false), // déjà protégées : rien à redemander
    fakeStorage(false, true), // accordée
    fakeStorage(false, false), // refusée
    undefined, // navigateur sans navigator.storage
    {
      persisted: async () => {
        throw new Error('refus')
      },
    },
  ]
  try {
    for (const storage of cases) {
      Object.defineProperty(globalThis, 'navigator', { value: { storage }, configurable: true })
      results.push(await history.protectStoredData())
    }
  } finally {
    Object.defineProperty(globalThis, 'navigator', original)
    console.error = originalError
  }
  check(
    results.join() === 'true,true,false,false,false' && persistCalls === 2,
    'stockage : protection des données demandée au navigateur seulement si besoin, sans erreur possible',
  )
}
