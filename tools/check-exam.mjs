// Contrôles de la logique d'examen, lancés par tools/check.mjs (npm run check) :
// barème et verdict (M0.4), les trois chronos et la reprise d'un examen interrompu (M1.2).
// Chaque fonction reçoit les modules de l'app (`app`) et `check(isOk, label)` pour noter un résultat.

/**
 * Joue un examen complet de 40 questions en mode 20 s, 3 s par question.
 * `chooseLetters(index)` donne les lettres cochées pour la question `index`.
 */
function playExam(examSession, chooseLetters) {
  let now = 0
  let state = examSession.createExamState(40, 'perQuestion', now)
  for (let index = 0; index < 40; index++) {
    for (const letter of chooseLetters(index)) {
      state = examSession.examReducer(state, { type: 'toggle', letter })
    }
    now += 3000
    state = examSession.examReducer(state, { type: 'validate', now })
  }
  return state
}

/** Barème, score et verdict, avec le corrigé de la Série 01 (`answerKey`). */
export function checkScoring({ examSession, scoring }, answerKey, check) {
  // correctExam n'a besoin ici que des bonnes lettres de chaque question
  const questions = answerKey.map((letters) => ({ correctLetters: letters }))
  const scoreOf = (state) => scoring.correctExam(questions, state.answers).score

  const perfect = playExam(examSession, (index) => answerKey[index])
  check(
    perfect.phase === 'result' && scoreOf(perfect) === 40,
    'tout juste → 40/40, résultat affiché',
  )
  const fiveWrong = playExam(examSession, (index) =>
    index < 5 ? ['A', 'B', 'C', 'D'] : answerKey[index],
  )
  check(scoreOf(fiveWrong) === 35 && scoring.getVerdict(35) === 'green', '5 erreurs → 35, feu vert')
  const sixEmpty = playExam(examSession, (index) => (index < 6 ? [] : answerKey[index]))
  check(scoreOf(sixEmpty) === 34 && scoring.getVerdict(34) === 'orange', '6 vides → 34, feu orange')
  check(
    scoring.getVerdict(30) === 'orange' && scoring.getVerdict(29) === 'red',
    '30 → orange, 29 → rouge',
  )

  const incomplete = scoring.isAnswerCorrect(['A'], ['A', 'D'])
  const tooMany = scoring.isAnswerCorrect(['A', 'B', 'D'], ['A', 'D'])
  const otherOrder = scoring.isAnswerCorrect(['D', 'A'], ['A', 'D'])
  check(
    !incomplete && !tooMany && otherOrder,
    'barème : incomplète ou en trop = faux ; ordre indifférent',
  )

  const threeEmpty = playExam(examSession, (index) => (index < 3 ? [] : answerKey[index]))
  const result = scoring.correctExam(questions, threeEmpty.answers)
  check(
    result.score === 37 && result.unansweredCount === 3 && !result.results[0].isCorrect,
    'correctExam : 37/40, 3 sans réponse, détail par question',
  )

  // Règle commune à l'examen et à l'entraînement (audit n°02, DUP-01)
  const answers = [['B'], []]
  const added = scoring.toggleAnswer(answers, 0, 'A')
  const removed = scoring.toggleAnswer(added, 0, 'B')
  check(
    added[0].join() === 'A,B' &&
      removed[0].join() === 'A' &&
      added[1] === answers[1] &&
      answers[0].join() === 'B',
    'toggleAnswer : lettres rangées A→D, décocher retire, autres questions et liste de départ inchangées',
  )
}

/** Chrono de 20 s : affichage, validation automatique, mise en veille, pas de retour. */
export function checkPerQuestionTimer({ examSession }, check) {
  const { createExamState, examReducer, SECONDS_PER_QUESTION } = examSession
  let state = examReducer(createExamState(40, 'perQuestion', 0), { type: 'tick', now: 250 })
  check(state.secondsLeft === 20, '20 s : à 0,25 s, le chrono affiche 20')
  state = examReducer(state, { type: 'tick', now: 19_100 })
  check(
    state.secondsLeft === 1 && state.currentIndex === 0,
    '20 s : à 19,1 s, affiche 1, toujours la question 1',
  )

  state = examReducer(state, { type: 'toggle', letter: 'B' })
  state = examReducer(state, { type: 'tick', now: 20_000 })
  check(
    state.currentIndex === 1 && state.answers[0].join() === 'B' && state.secondsLeft === 20,
    '20 s : à 0, validée automatiquement avec B, question 2 à 20 s',
  )
  check(
    examReducer(state, { type: 'goTo', index: 0 }) === state,
    '20 s : impossible de revenir à la question précédente',
  )

  // Téléphone en veille 2 minutes : seule la question en cours expire
  state = examReducer(state, { type: 'tick', now: 140_000 })
  check(
    state.currentIndex === 2 && state.answers[1].length === 0,
    '20 s : veille longue, seule la question en cours expire',
  )

  let now = 140_000
  for (let index = 2; index < 40; index++) {
    now += SECONDS_PER_QUESTION * 1000
    state = examReducer(state, { type: 'tick', now })
  }
  check(
    state.phase === 'result' && state.answers.length === 40,
    '20 s : fin par le temps → résultat, 40 réponses',
  )
  check(
    examReducer(state, { type: 'toggle', letter: 'A' }) === state,
    'après la fin, cocher ne change plus rien',
  )
}

/** Chrono de 30 min au total : navigation libre, réponse modifiable, fin à 0 ou sur demande. */
export function checkGlobalTimer({ examSession }, check) {
  const { createExamState, examReducer, GLOBAL_EXAM_SECONDS } = examSession
  let state = createExamState(40, 'global', 0)
  check(state.secondsLeft === 1800 && GLOBAL_EXAM_SECONDS === 1800, '30 min : affiche 1800 s')

  state = examReducer(state, { type: 'toggle', letter: 'A' })
  state = examReducer(state, { type: 'goTo', index: 1 })
  state = examReducer(state, { type: 'goTo', index: 0 })
  state = examReducer(state, { type: 'toggle', letter: 'A' })
  state = examReducer(state, { type: 'toggle', letter: 'C' })
  check(
    state.currentIndex === 0 && state.answers[0].join() === 'C',
    '30 min : retour sur la question 1, réponse changée de A à C',
  )
  check(
    examReducer(state, { type: 'goTo', index: 40 }) === state &&
      examReducer(state, { type: 'validate', now: 1000 }) === state,
    '30 min : pas de question 41, pas de « Valider »',
  )

  const ticked = examReducer(state, { type: 'tick', now: 10_000 })
  check(
    ticked.secondsLeft === 1790 && ticked.phase === 'question',
    '30 min : à 10 s, affiche 1790, examen en cours',
  )
  const timeUp = examReducer(ticked, { type: 'tick', now: 1_800_000 })
  check(
    timeUp.phase === 'result' && timeUp.answers.length === 40,
    '30 min : à 0, examen terminé, 40 réponses',
  )
  check(
    examReducer(state, { type: 'finish', now: 2000 }).phase === 'result',
    '30 min : « Terminer » avant la fin → résultat',
  )
}

/** Sans chrono : le temps ne compte pas, une question à la fois, pas de retour. */
export function checkNoTimer({ examSession }, check) {
  const { createExamState, examReducer } = examSession
  let state = createExamState(40, 'none', 0)
  check(
    state.secondsLeft === null && examReducer(state, { type: 'tick', now: 3_600_000 }) === state,
    'sans chrono : rien ne change après 1 h',
  )
  state = examReducer(state, { type: 'toggle', letter: 'D' })
  state = examReducer(state, { type: 'validate', now: 0 })
  check(
    state.currentIndex === 1 &&
      state.answers[0].join() === 'D' &&
      examReducer(state, { type: 'goTo', index: 0 }) === state,
    'sans chrono : « Valider » passe à la question 2, pas de retour',
  )
}

/** Reprise d'un examen interrompu : enregistrement, relecture, temps rendu. */
export function checkResume({ examSession, savedExam, content }, check) {
  const { createExamState, examReducer, getExamProgress, resumeExamState } = examSession

  // 20 s : interrompu à la question 3 avec 5 s restantes → reprend à la question 3, 20 s pleines
  let state = createExamState(40, 'perQuestion', 0)
  state = examReducer(state, { type: 'validate', now: 1000 })
  state = examReducer(state, { type: 'validate', now: 2000 })
  state = examReducer(state, { type: 'toggle', letter: 'B' })
  const progress = getExamProgress(state, 17_000)
  const items = content.getSeriesById('S12').questions
  const text = JSON.stringify({ version: 3, examId: 'S12', items, ...progress })
  const reloaded = savedExam.parseSavedExam(text)
  const resumed = resumeExamState(reloaded, 500_000)
  check(
    reloaded.examId === 'S12' &&
      reloaded.items.length === 40 &&
      resumed.currentIndex === 2 &&
      resumed.answers[2].join() === 'B' &&
      resumed.secondsLeft === 20,
    '20 s : reprise à la question 3, case cochée gardée, 20 s pleines',
  )

  // 30 min : 12 min écoulées avant l'interruption → il reste 18 min à la reprise
  const global = createExamState(40, 'global', 0)
  const globalResumed = resumeExamState(getExamProgress(global, 720_000), 9_000_000)
  check(globalResumed.secondsLeft === 1080, '30 min : reprise avec le temps restant (18 min)')

  const none = createExamState(40, 'none', 0)
  check(
    resumeExamState(getExamProgress(none, 5000), 9_000_000).secondsLeft === null,
    'sans chrono : reprise toujours sans chrono',
  )

  const broken = [
    'pas du json',
    JSON.stringify({ ...JSON.parse(text), version: 2 }),
    JSON.stringify({ ...JSON.parse(text), startedAt: undefined }),
    JSON.stringify({ ...JSON.parse(text), items: items.slice(1) }),
    JSON.stringify({ ...JSON.parse(text), timerMode: 'turbo' }),
    JSON.stringify({ ...JSON.parse(text), currentIndex: 40 }),
    JSON.stringify({
      ...JSON.parse(text),
      answers: progress.answers.map((letters, index) => (index === 0 ? ['E'] : letters)),
    }),
  ]
  check(
    broken.every((brokenText) => savedExam.parseSavedExam(brokenText) === null),
    'enregistrement abîmé ou d’un autre format → ignoré, sans plantage',
  )
}
