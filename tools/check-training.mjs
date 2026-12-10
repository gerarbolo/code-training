// Contrôles de l'entraînement (M2.1, M2.2 ; F-011, F-012, F-050), lancés par tools/check.mjs
// (npm run check) : tirage des 20 questions (jamais vues d'abord), déroulé avec correction
// immédiate, reprise après une pause, fiche d'historique d'une séance, et révision des
// erreurs (liste des questions ratées, tirage).

import { seededRandom } from './check-random.mjs'

/** Liste des 10 thèmes de l'app = thèmes présents dans la banque, chacun avec 20 questions au moins. */
export function checkTrainingThemes({ content, trainingDraw }, check) {
  const bankThemes = new Set(
    content
      .getAllSeries()
      .flatMap((series) =>
        series.questions.map((item) => content.getDisplayedQuestion(item).question.theme),
      ),
  )
  const sizes = content.THEME_IDS.map((themeId) => content.getQuestionsOfTheme(themeId).length)
  check(
    content.THEME_IDS.length === 10 &&
      bankThemes.size === 10 &&
      content.THEME_IDS.every((themeId) => bankThemes.has(themeId)) &&
      sizes.every((size) => size >= trainingDraw.TRAINING_SIZE),
    `entraînement : 10 thèmes, de ${Math.min(...sizes)} à ${Math.max(...sizes)} questions chacun`,
  )
}

/** Problèmes d'un tirage : taille, doublons, thème, ordre des réponses. */
function findTrainingProblems(items, themeId, { content, trainingDraw }) {
  const problems = []
  if (items.length !== trainingDraw.TRAINING_SIZE) problems.push(`${items.length} questions`)
  if (new Set(items.map((item) => item.id)).size !== items.length) problems.push('doublon')
  const themeIds = new Set(content.getQuestionsOfTheme(themeId).map((question) => question.id))
  if (!items.every((item) => themeIds.has(item.id))) problems.push('question hors du thème')
  if (!items.every((item) => [...item.order].sort().join('') === 'ABCD')) {
    problems.push('ordre des réponses invalide')
  }
  return problems
}

/** Tirage sur chaque thème : jamais vues d'abord, complétées par des questions déjà vues. */
export function checkTrainingDraw(app, check) {
  const { content, trainingDraw } = app
  const random = seededRandom(2026)
  const problems = []
  for (const themeId of content.THEME_IDS) {
    const themeQuestionIds = content.getQuestionsOfTheme(themeId).map((question) => question.id)
    // Toutes les questions du thème déjà vues sauf 7 : les 7 doivent être tirées, plus 13 vues
    const neverAnswered = themeQuestionIds.slice(0, 7)
    const answered = new Set(themeQuestionIds.slice(7))
    const items = trainingDraw.drawTraining(themeId, answered, random)
    problems.push(...findTrainingProblems(items, themeId, app).map((p) => `${themeId} : ${p}`))
    if (!neverAnswered.every((id) => items.some((item) => item.id === id))) {
      problems.push(`${themeId} : une question jamais vue manque`)
    }
  }
  problems.forEach((problem) => console.log(`         ${problem}`))
  check(
    problems.length === 0,
    'entraînement : tirage valide sur les 10 thèmes (7 jamais vues incluses)',
  )

  // Thème « route » (113 questions) avec 50 déjà vues : les 20 tirées sont toutes nouvelles
  const route = content.getQuestionsOfTheme('route').map((question) => question.id)
  const seen = new Set(route.slice(0, 50))
  const fresh = trainingDraw.drawTraining('route', seen, random)
  const shuffledOrders = fresh.filter((item) => item.order.join('') !== 'ABCD').length
  check(
    fresh.every((item) => !seen.has(item.id)) && shuffledOrders > 0,
    'entraînement : jamais vues d’abord (50 vues sur 113 → 20 nouvelles), réponses mélangées',
  )
}

/** Déroulé : Vérifier → correction → suivante ; bilan après la 20e ; recommencer. */
export function checkTrainingFlow({ trainingSession }, check) {
  const { createTrainingState, trainingReducer } = trainingSession
  let state = createTrainingState(20, 1000)
  const emptyCheck = trainingReducer(state, { type: 'check', now: 1500 })
  state = trainingReducer(state, { type: 'toggle', letter: 'B' })
  const tooEarly = trainingReducer(state, { type: 'next', now: 2000 })
  state = trainingReducer(state, { type: 'check', now: 3000 })
  const frozen = trainingReducer(state, { type: 'toggle', letter: 'C' })
  check(
    emptyCheck.phase === 'question' &&
      tooEarly.currentIndex === 0 &&
      state.phase === 'feedback' &&
      frozen.answers[0].join() === 'B',
    'entraînement : « Vérifier » refusé sans réponse, puis réponse figée pendant la correction',
  )

  for (let index = 0; index < 20; index += 1) {
    if (state.phase === 'question') {
      state = trainingReducer(state, { type: 'toggle', letter: 'A' })
      state = trainingReducer(state, { type: 'check', now: 4000 + index })
    }
    state = trainingReducer(state, { type: 'next', now: 5000 + index })
  }
  const correction = trainingReducer(state, { type: 'showCorrection' })
  const restarted = trainingReducer(state, { type: 'restart', now: 9000 })
  check(
    state.phase === 'result' &&
      state.finishedAt === 5019 &&
      state.startedAt === 1000 &&
      correction.phase === 'correction' &&
      restarted.phase === 'question' &&
      restarted.currentIndex === 0 &&
      restarted.answers.every((letters) => letters.length === 0) &&
      restarted.startedAt === 9000,
    'entraînement : bilan après la 20e (heure de fin notée), correction, recommencer à zéro',
  )
}

/** Segments et compteur « 1 bonne sur 2 » : questions 1 et 2 corrigées, 3 pas encore. */
export function checkCheckedResults({ trainingSession }, check) {
  const { createTrainingState, trainingReducer } = trainingSession
  const questions = Array.from({ length: 3 }, () => ({ correctLetters: ['A'] }))
  let small = createTrainingState(3, 0)
  for (const letter of ['A', 'B']) {
    small = trainingReducer(small, { type: 'toggle', letter })
    small = trainingReducer(small, { type: 'check', now: 0 })
    small = trainingReducer(small, { type: 'next', now: 1000 })
  }
  const beforeCheck = trainingSession.getCheckedResults(small, questions)
  small = trainingReducer(small, { type: 'toggle', letter: 'A' })
  const afterCheck = trainingSession.getCheckedResults(
    trainingReducer(small, { type: 'check', now: 2000 }),
    questions,
  )
  check(
    beforeCheck.join() === 'true,false,' && afterCheck.join() === 'true,false,true',
    'entraînement : juste / faux des questions déjà corrigées, la question affichée seulement après « Vérifier »',
  )
}

/**
 * Double appui sur « Vérifier » (audit n°05, BUG-02) : « Question suivante » est ignoré pendant
 * NEXT_DELAY_MS, puis accepté ; une séance reprise en pleine correction n'attend pas.
 */
export function checkNextDelay({ trainingSession }, check) {
  const { createTrainingState, trainingReducer, resumeTrainingState, NEXT_DELAY_MS } =
    trainingSession
  let state = createTrainingState(20, 0)
  state = trainingReducer(state, { type: 'toggle', letter: 'A' })
  state = trainingReducer(state, { type: 'check', now: 10000 })
  const doubleTap = trainingReducer(state, { type: 'next', now: 10200 })
  const afterDelay = trainingReducer(state, { type: 'next', now: 10000 + NEXT_DELAY_MS })
  const resumed = resumeTrainingState(trainingSession.getTrainingProgress(state))
  const resumedNext = trainingReducer(resumed, { type: 'next', now: 10001 })
  check(
    NEXT_DELAY_MS === 500 &&
      doubleTap.phase === 'feedback' &&
      doubleTap.currentIndex === 0 &&
      afterDelay.currentIndex === 1 &&
      afterDelay.checkedAt === null &&
      resumedNext.currentIndex === 1,
    'entraînement : « Question suivante » ignoré 0,5 s après « Vérifier » (double appui), puis accepté',
  )
}

/** Reprise : un enregistrement valide est relu à l'identique ; un enregistrement abîmé est ignoré. */
export function checkTrainingResume(app, check) {
  const { savedTraining, trainingSession, trainingDraw } = app
  const items = trainingDraw.drawTraining('secours', new Set(), seededRandom(7))
  let state = trainingSession.createTrainingState(items.length, 4000)
  state = trainingSession.trainingReducer(state, { type: 'toggle', letter: 'C' })
  state = trainingSession.trainingReducer(state, { type: 'check', now: 4500 })
  const progress = trainingSession.getTrainingProgress(state)
  const record = { version: 2, topic: 'secours', items, ...progress }
  const parsed = savedTraining.parseSavedTraining(JSON.stringify(record))
  const resumed = trainingSession.resumeTrainingState(parsed)
  check(
    parsed !== null &&
      resumed.phase === 'feedback' &&
      resumed.currentIndex === 0 &&
      resumed.answers[0].join() === 'C' &&
      resumed.startedAt === 4000 &&
      resumed.questionCount === 20 &&
      JSON.stringify(parsed.items) === JSON.stringify(items),
    'entraînement : séance reprise à la même question, correction affichée, mêmes questions',
  )
  const review = savedTraining.parseSavedTraining(JSON.stringify({ ...record, topic: 'erreurs' }))
  check(review?.topic === 'erreurs', 'révision des erreurs : séance en cours reprise')

  const broken = [
    'pas du JSON',
    JSON.stringify({ ...record, version: 99 }),
    JSON.stringify({ ...record, topic: 'inconnu' }),
    // Format de M2.1 (version 1, `themeId`) : ignoré
    JSON.stringify({ ...record, version: 1, topic: undefined, themeId: 'secours' }),
    JSON.stringify({ ...record, phase: 'result' }),
    JSON.stringify({ ...record, currentIndex: 20 }),
    JSON.stringify({ ...record, items: items.slice(1) }),
    JSON.stringify({
      ...record,
      items: [{ id: 'Q9999', order: ['A', 'B', 'C', 'D'] }, ...items.slice(1)],
    }),
    JSON.stringify({ ...record, startedAt: undefined }),
  ]
  check(
    broken.every((text) => savedTraining.parseSavedTraining(text) === null),
    `entraînement : ${broken.length} enregistrements abîmés ignorés`,
  )
}

/** Fiche d'historique d'une séance : « entraînement », jamais « réussi », réponses de la banque. */
export function checkTrainingAttempt({ attempt, content, trainingDraw }, check) {
  const items = trainingDraw.drawTraining('vehicule', new Set(), seededRandom(11))
  const questions = items.map(content.getDisplayedQuestion)
  // Toutes justes : 20/20, mais pas de « réussi » (le seuil 35/40 ne vaut que pour l'examen)
  const answers = questions.map((displayed) => displayed.correctLetters)
  const source = {
    kind: 'training',
    examId: 'theme-vehicule',
    seriesNo: null,
    themeId: 'vehicule',
    items,
  }
  const times = { timerMode: 'none', startedAt: 1234, finishedAt: 5678 }
  const saved = attempt.createAttempt(source, questions, answers, times)
  const answeredIds = attempt.getAnsweredIds([saved])
  check(
    saved.id === 'theme-vehicule-1234' &&
      saved.kind === 'training' &&
      saved.themeId === 'vehicule' &&
      saved.score === 20 &&
      saved.total === 20 &&
      saved.isPassed === false &&
      attempt.getExamAttempts([saved]).length === 0 &&
      items.every((item) => answeredIds.has(item.id)),
    'entraînement : fiche 20/20 marquée « entraînement », questions comptées comme vues',
  )
}

/** Fiche d'historique minimale pour les contrôles : `results` = { Q0001: true, … }. */
function fakeAttempt(finishedAt, results) {
  const answers = Object.entries(results).map(([id, isCorrect]) => ({ id, isCorrect }))
  return { kind: 'exam', finishedAt, answers }
}

/** Liste des erreurs : dernière réponse fausse ou vide, tous modes confondus (F-012). */
export function checkMistakes({ attempt, content, trainingDraw }, check) {
  // Examen à 100 : Q1 fausse, Q2 juste, Q3 vide, Q4 fausse ; entraînement à 200 : Q1 réussie,
  // Q2 ratée ; entraînement à 300 : Q4 encore ratée. Fiches données dans le désordre.
  const exam = fakeAttempt(100, { Q0001: false, Q0002: true, Q0003: false, Q0004: false })
  const training = { ...fakeAttempt(200, { Q0001: true, Q0002: false }), kind: 'training' }
  const later = { ...fakeAttempt(300, { Q0004: false }), kind: 'training' }
  const mistakes = attempt.getMistakeIds([later, exam, training])
  check(
    [...mistakes].sort().join() === 'Q0002,Q0003,Q0004' && attempt.getMistakeIds([]).length === 0,
    'erreurs : Q1 sortie après réussite, Q2 entrée après échec, Q3 (sans réponse) et Q4 restées',
  )

  // Avec de vraies fiches : séance toute fausse puis la même toute juste → plus d'erreurs
  const items = trainingDraw.drawTraining('environnement', new Set(), seededRandom(5))
  const questions = items.map(content.getDisplayedQuestion)
  const source = {
    kind: 'training',
    examId: 'theme-environnement',
    seriesNo: null,
    themeId: 'environnement',
    items,
  }
  const wrongLetters = questions.map((displayed) =>
    ['A', 'B', 'C', 'D'].filter((letter) => !displayed.correctLetters.includes(letter)),
  )
  const failed = attempt.createAttempt(source, questions, wrongLetters, {
    timerMode: 'none',
    startedAt: 1000,
    finishedAt: 2000,
  })
  const rightLetters = questions.map((displayed) => displayed.correctLetters)
  const succeeded = attempt.createAttempt(source, questions, rightLetters, {
    timerMode: 'none',
    startedAt: 3000,
    finishedAt: 4000,
  })
  check(
    attempt.getMistakeIds([failed]).length === 20 &&
      attempt.getMistakeIds([succeeded, failed]).length === 0,
    'erreurs : 20 questions ratées entrent dans la liste, puis en sortent une fois réussies',
  )
}

/** Tirage d'une révision : 20 au plus, sans doublon, parmi les erreurs ; vide sans erreur. */
export function checkMistakeDraw({ content, trainingDraw }, check) {
  const random = seededRandom(99)
  const manyIds = content
    .getQuestionsOfTheme('route')
    .slice(0, 25)
    .map((question) => question.id)
  const many = trainingDraw.drawReview(manyIds, random)
  const few = trainingDraw.drawReview(['Q0010', 'Q0020', 'Q0030'], random)
  const isValid = (drawn, ids) =>
    new Set(drawn.map((item) => item.id)).size === drawn.length &&
    drawn.every((item) => ids.includes(item.id) && [...item.order].sort().join('') === 'ABCD')
  check(
    many.length === 20 &&
      isValid(many, manyIds) &&
      few.length === 3 &&
      isValid(few, ['Q0010', 'Q0020', 'Q0030']) &&
      trainingDraw.drawReview([], random).length === 0,
    'révision des erreurs : 25 erreurs → 20 tirées, 3 → 3, aucune → séance vide',
  )
}
