// Contrôles du test de niveau (M2.4, F-014), lancés par tools/check.mjs (npm run check) :
// 40 questions, 4 par thème ; score de chaque thème trié du plus faible au plus fort ;
// thème conseillé (le plus faible), ou aucun si tout est juste.

import { seededRandom } from './check-random.mjs'

/** Corrige un test où `isRight(themeId, rankInTheme)` dit si la réponse est juste. */
function correctTest({ content, scoring, randomExam }, isRight) {
  const questions = randomExam.drawRandomExam(seededRandom(321)).map(content.getDisplayedQuestion)
  const seenPerTheme = new Map()
  const answers = questions.map((displayed) => {
    const themeId = displayed.question.theme
    const rank = seenPerTheme.get(themeId) ?? 0
    seenPerTheme.set(themeId, rank + 1)
    const wrong = ['A', 'B', 'C', 'D'].filter(
      (letter) => !displayed.correctLetters.includes(letter),
    )
    return isRight(themeId, rank) ? displayed.correctLetters : [wrong[0]]
  })
  return scoring.correctExam(questions, answers).results
}

export function checkLevelTest(app, check) {
  const { levelTest, content, trainingTopic } = app
  // Premiers secours : 0/4 ; La route et Le conducteur : 2/4 ; Mécanique : 3/4 ; le reste : 4/4
  const plan = { secours: 0, route: 2, conducteur: 2, mecanique: 3 }
  const results = correctTest(app, (themeId, rank) => rank < (plan[themeId] ?? 4))
  const scores = levelTest.getThemeScores(results)
  const order = scores.map((score) => `${score.themeId}:${score.correct}/${score.total}`)
  const expectedTail = content.THEME_IDS.filter((themeId) => !(themeId in plan)).map(
    (themeId) => `${themeId}:4/4`,
  )
  const expected = ['secours:0/4', 'conducteur:2/4', 'route:2/4', 'mecanique:3/4', ...expectedTail]
  const recommended = levelTest.getRecommendedTheme(scores)
  check(
    results.length === 40 &&
      order.join() === expected.join() &&
      recommended?.themeId === 'secours' &&
      recommended.correct === 0,
    'test de niveau : 40 questions, thèmes du plus faible au plus fort (égalités dans l’ordre de l’épreuve), conseil « Premiers secours »',
  )

  const perfect = levelTest.getThemeScores(correctTest(app, () => true))
  check(
    perfect.length === 10 &&
      perfect.every((score) => score.correct === 4) &&
      levelTest.getRecommendedTheme(perfect) === null &&
      trainingTopic.toTrainingTopic('test-niveau') === 'test-niveau' &&
      trainingTopic.getTopicThemeId('test-niveau') === null,
    'test de niveau : tout juste → aucun thème faible (conseil : examen blanc) ; adresse « test-niveau »',
  )
}
