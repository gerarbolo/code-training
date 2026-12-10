// Contrôles de la répétition espacée (M2.3, F-013), lancés par tools/check.mjs (npm run check) :
// calendrier d'une question ratée puis réussie (1, 3, 7, 15, 30 jours, puis maîtrisée), retour
// au début en cas d'échec, réussite avant la date sans effet, questions jamais ratées non
// suivies, et sujets de séance (thème, erreurs, à revoir).

const DAY_MS = 24 * 60 * 60 * 1000

/** Heure locale du jour `day` (0 = 10 janvier 2026) à `hour` heures, en ms. */
const at = (day, hour = 0) => new Date(2026, 0, 10 + day, hour).getTime()

/** Fiche d'historique minimale : `results` = { Q0001: true, … }. */
function fakeAttempt(kind, finishedAt, results) {
  const answers = Object.entries(results).map(([id, isCorrect]) => ({ id, isCorrect }))
  return { kind, finishedAt, answers }
}

/** Parcours complet d'une question : ratée, puis réussie à chaque rappel jusqu'à maîtrisée. */
export function checkReviewCalendar({ spacedReview }, check) {
  const { getReviewSchedule, getDueReviewIds } = spacedReview
  const attempts = [fakeAttempt('exam', at(0, 14), { Q0001: false })]
  const dueAt = (now) => getDueReviewIds(attempts, now).includes('Q0001')
  const state = () => getReviewSchedule(attempts).get('Q0001')

  const inMistakes = state().successCount === 0 && !dueAt(at(0, 15))
  attempts.push(fakeAttempt('training', at(0, 16), { Q0001: true })) // sortie de « Mes erreurs »
  const first = state()
  attempts.push(fakeAttempt('exam', at(0, 20), { Q0001: true })) // avant la date : sans effet
  const early = state()
  check(
    inMistakes &&
      first.successCount === 1 &&
      first.nextReviewAt === at(1) &&
      early.successCount === 1 &&
      !dueAt(at(0, 23)) &&
      dueAt(at(1, 8)),
    'répétition : ratée → « Mes erreurs » ; réussie → revient le lendemain ; réussie avant la date → sans effet',
  )

  // Rappels réussis à chaque date : 3, 7, 15 puis 30 jours, puis maîtrisée
  const recallDays = [1, 4, 11, 26]
  const delays = []
  for (const day of recallDays) {
    attempts.push(fakeAttempt('training', at(day, 9), { Q0001: true }))
    delays.push(Math.round((state().nextReviewAt - at(day)) / DAY_MS))
  }
  const beforeLast = !dueAt(at(55, 23)) && dueAt(at(56, 0))
  attempts.push(fakeAttempt('training', at(56, 9), { Q0001: true }))
  check(
    delays.join() === '3,7,15,30' &&
      beforeLast &&
      state().nextReviewAt === null &&
      !dueAt(at(1000)),
    `répétition : rappels réussis → ${delays.join(', ')} jours, puis maîtrisée (ne revient plus)`,
  )
}

/** Échec à un rappel : retour dans « Mes erreurs » ; jamais ratée : non suivie ; ordre des fiches. */
export function checkReviewReset({ spacedReview, attempt }, check) {
  const { getReviewSchedule, getDueReviewIds } = spacedReview
  const attempts = [
    fakeAttempt('training', at(4, 10), { Q0002: false }), // ratée au rappel du 3e jour
    fakeAttempt('exam', at(0, 9), { Q0002: false, Q0003: true }),
    fakeAttempt('training', at(0, 10), { Q0002: true }),
    fakeAttempt('training', at(1, 10), { Q0002: true }),
  ]
  const schedule = getReviewSchedule(attempts)
  const reset = schedule.get('Q0002')
  check(
    reset.successCount === 0 &&
      !getDueReviewIds(attempts, at(30)).includes('Q0002') &&
      attempt.getMistakeIds(attempts).includes('Q0002') &&
      !schedule.has('Q0003') &&
      getDueReviewIds([], at(0)).length === 0,
    'répétition : ratée au rappel → retour dans « Mes erreurs » ; jamais ratée → non suivie',
  )
}

/** Sujets de séance : adresses connues, et sujet retrouvé depuis une fiche d'historique. */
export function checkTrainingTopics({ trainingTopic, savedTraining, trainingDraw }, check) {
  const { toTrainingTopic, getTopicExamId, getAttemptTopic } = trainingTopic
  const items = trainingDraw.drawReview(['Q0010', 'Q0020'])
  const record = {
    version: 2,
    topic: 'a-revoir',
    items,
    phase: 'question',
    currentIndex: 0,
    answers: [[], []],
    startedAt: 1,
  }
  check(
    toTrainingTopic('a-revoir') === 'a-revoir' &&
      toTrainingTopic('erreurs') === 'erreurs' &&
      toTrainingTopic('secours') === 'secours' &&
      toTrainingTopic('inconnu') === null &&
      getTopicExamId('a-revoir') === 'a-revoir' &&
      getTopicExamId('secours') === 'theme-secours' &&
      getAttemptTopic({ kind: 'exam', examId: 'S01', themeId: null }) === null &&
      getAttemptTopic({ kind: 'training', examId: 'theme-route', themeId: 'route' }) === 'route' &&
      getAttemptTopic({ kind: 'training', examId: 'a-revoir', themeId: null }) === 'a-revoir' &&
      savedTraining.parseSavedTraining(JSON.stringify(record))?.topic === 'a-revoir',
    'sujets de séance : thème, « erreurs », « a-revoir » ; séance « à revoir » en cours reprise',
  )
}
