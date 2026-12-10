// Contrôles automatiques de l'app, à relancer après chaque modification : npm run check
//
// 1. Logique d'examen (barème, verdict, les trois chronos, reprise) : tools/check-exam.mjs ;
//    examen aléatoire (tirage, répartition par thème, reprise) : tools/check-random.mjs ;
//    historique (fiche d'examen, correction revue, badges) : tools/check-history.mjs ;
//    entraînement par thème et révision des erreurs (tirage, déroulé, reprise, fiche,
//    liste des erreurs) : tools/check-training.mjs ; répétition espacée (calendrier des
//    rappels, sujets de séance) : tools/check-review.mjs ; test de niveau (score par thème,
//    conseil) : tools/check-level.mjs ; tableau de bord (courbe, jours de suite, taux par thème, indice « prêt », parcours) :
//    tools/check-progress.mjs ; date d'examen et rythme conseillé : tools/check-exam-date.mjs ;
//    lexique des panneaux (familles, recherche, rangement) : tools/check-signs.mjs ;
//    sources reliées aux corrections : tools/check-sources.mjs ; e-mail de signalement d'erreur :
//    tools/check-report.mjs ; images (schémas, panneaux, crédits) : tools/check-illustrations.mjs ;
//    réglages (thème, taille du texte, script de index.html) : tools/check-settings.mjs ;
//    app installable et hors ligne (fichiers gardés, manifest, icônes) : tools/check-pwa.mjs ;
//    accessibilité (titre d'onglet de chaque écran, contour clavier dans les panneaux bleus) :
//    tools/check-accessibility.mjs ; textes légaux (liens, typographie, accès depuis Réglages,
//    « noindex ») : tools/check-legal.mjs ; typographie de tous les textes de l'interface :
//    tools/check-texts.mjs.
// 2. Les 80 séries telles que l'app les affiche, comparées au texte du PDF : énoncé,
//    ordre des réponses et bonnes réponses de chacune des 3 200 questions (M1.1),
//    et conseil de fin de série (M1.3) ; fiches « Repères essentiels » (p. 3) et conseils
//    du mode d'emploi (p. 2) de l'écran « Repères et conseils » (M4.1) ; sources officielles et
//    note « Sources et limites » (p. 6) de l'écran « Sources et limites » (M4.3).
//
// Le texte du PDF est relu dans tools/out/pages.txt (étape 1 du README) par
// tools/pdf-text.mjs, sans passer par tools/parse.mjs.
// Le code de l'app est chargé par Vite, qui sait lire les fichiers .ts et les imports .json.

import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import {
  checkGlobalTimer,
  checkNoTimer,
  checkPerQuestionTimer,
  checkResume,
  checkScoring,
} from './check-exam.mjs'
import { checkDateInput, checkExamDateParsing, checkRevisionPhase } from './check-exam-date.mjs'
import { checkSignEntries, checkSignGroups, checkSignSearch } from './check-signs.mjs'
import { checkIllustrations } from './check-illustrations.mjs'
import { checkPageTitles, checkPanelFocus } from './check-accessibility.mjs'
import { checkLegalAccess, checkLegalTexts } from './check-legal.mjs'
import { checkInterfaceSpacing } from './check-texts.mjs'
import { checkInstallableApp } from './check-pwa.mjs'
import { checkErrorReport } from './check-report.mjs'
import {
  checkIndexScript,
  checkSettingsParsing,
  checkSettingsStyles,
  checkThemeColor,
} from './check-settings.mjs'
import { checkQuestionSources } from './check-sources.mjs'
import { checkAttempts, checkBestResults, checkExamTimes } from './check-history.mjs'
import { checkLevelTest } from './check-level.mjs'
import {
  checkDayStreak,
  checkGuidedPath,
  checkReadiness,
  checkScoreHistory,
  checkThemeRates,
} from './check-progress.mjs'
import { checkRandomDraw, checkRandomResume } from './check-random.mjs'
import { checkReviewCalendar, checkReviewReset, checkTrainingTopics } from './check-review.mjs'
import {
  checkCheckedResults,
  checkMistakeDraw,
  checkMistakes,
  checkTrainingAttempt,
  checkTrainingDraw,
  checkTrainingFlow,
  checkTrainingResume,
  checkTrainingThemes,
} from './check-training.mjs'
import { readPdfPageLines, readPdfSeries } from './pdf-text.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PAGES_FILE = join(ROOT, 'tools/out/pages.txt')

let failureCount = 0

/** Affiche le résultat d'un contrôle et compte les échecs. */
function check(isOk, label) {
  if (!isOk) {
    failureCount += 1
  }
  console.log(`${isOk ? '  OK    ' : '  ÉCHEC '} ${label}`)
}

// ---------------------------------------------------------------------------
// 2. Les 80 séries, comparées au PDF
// ---------------------------------------------------------------------------

// Comparaison tolérante à la mise en forme : sans espaces ni majuscules, apostrophes unifiées
const normalize = (text) =>
  text.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, '').toLowerCase()
const startsLike = (fullText, pdfStart) => normalize(fullText).startsWith(normalize(pdfStart))

/** Liste les différences entre une question affichée par l'app et la même question du PDF. */
function compareQuestion(displayed, pdfQuestion, pdfAnswers, where) {
  const differences = []
  if (!startsLike(displayed.question.statement, pdfQuestion.statement)) {
    differences.push(`${where} : énoncé différent`)
  }
  displayed.options.forEach((option, position) => {
    if (!startsLike(option.text, pdfQuestion.options[position] ?? '\u0000')) {
      differences.push(`${where} : réponse ${option.letter} différente`)
    }
  })
  if (displayed.correctLetters.join() !== [...pdfAnswers].sort().join()) {
    differences.push(
      `${where} : bonnes réponses ${displayed.correctLetters} au lieu de ${pdfAnswers}`,
    )
  }
  return differences
}

/** Chaque série de l'app doit reprendre les 40 questions du PDF, dans le même ordre. */
function checkAllSeries({ content }, pdfSeries) {
  const allSeries = content.getAllSeries()
  const expectedIds = Array.from(
    { length: 80 },
    (_, index) => `S${String(index + 1).padStart(2, '0')}`,
  )
  check(
    allSeries.map((series) => series.id).join() === expectedIds.join(),
    '80 séries, de S01 à S80, dans l’ordre',
  )

  const differences = []
  let questionCount = 0
  for (const series of allSeries) {
    const pdf = pdfSeries.get(series.no)
    // Conseil de fin de série affiché sur l'écran Résultat (F-008)
    if (!pdf.advice || normalize(series.conseil ?? '') !== normalize(pdf.advice)) {
      differences.push(`${series.id} : conseil de fin de série différent`)
    }
    series.questions.forEach((item, index) => {
      const where = `${series.id} Q${String(index + 1).padStart(2, '0')}`
      const displayed = content.getDisplayedQuestion(item)
      differences.push(
        ...compareQuestion(displayed, pdf.questions[index], pdf.answers[index], where),
      )
      questionCount += 1
    })
  }
  differences.slice(0, 10).forEach((difference) => console.log(`         ${difference}`))
  check(
    questionCount === 3200 && differences.length === 0,
    `${questionCount} questions affichées (énoncé, ordre des réponses, bonnes réponses) et 80 conseils de fin de série conformes au PDF`,
  )
}

/**
 * Pages 2 et 3 du cahier : le titre de page, la phrase qui le suit, puis les fiches (titre et
 * texte) doivent être ceux de l'app, mot pour mot. Les conseils sont numérotés dans le PDF
 * (« 1. Travailler… ») : l'app les numérote elle-même, on retire donc le numéro avant de comparer.
 */
function checkGuidePages({ content, texts }) {
  const asText = (sections) => sections.map((section) => section.titre + section.texte).join('')
  const keyPointsPage = readPdfPageLines(PAGES_FILE, 3)
  const tipsPage = readPdfPageLines(PAGES_FILE, 2)
  const keyPointsMatch =
    keyPointsPage[0] === 'Repères essentiels' &&
    normalize(keyPointsPage[1]) === normalize(texts.texts.guide.keyPointsIntro) &&
    normalize(keyPointsPage.slice(2).join('')) === normalize(asText(content.getKeyPoints()))
  const tipsText = tipsPage
    .slice(2) // « Mode d'emploi et conseils », « Méthode d'entraînement »
    .map((line) => line.replace(/^\d+\. /, ''))
    .join('')
  const tipsMatch = normalize(tipsText) === normalize(asText(content.getStudyTips()))
  check(
    keyPointsMatch &&
      tipsMatch &&
      content.getKeyPoints().length === 6 &&
      content.getStudyTips().length === 5,
    'écran Repères et conseils : 6 fiches (p. 3) et 5 conseils (p. 2) identiques au PDF, mot pour mot',
  )
}

// Écran « Sources et limites » (M4.3) : sous-titre, 9 sources (organisme • titre, adresse) et
// note de la page 6, comparés au texte du PDF, espaces et retours à la ligne mis de côté.
function checkSourcesPage({ content, texts }) {
  const page = readPdfPageLines(PAGES_FILE, 6)
  const appLines = [
    texts.texts.sources.title,
    texts.texts.sources.listTitle,
    ...content
      .getOfficialSources()
      .flatMap((source) => [
        texts.texts.sources.sourceName(source.organisme, source.titre),
        source.url,
      ]),
    content.getSourcesNote(),
  ]
  check(
    content.getOfficialSources().length === 9 &&
      normalize(page.join('')) === normalize(appLines.join('')),
    'écran Sources et limites : 9 sources et note de la p. 6 identiques au PDF, mot pour mot',
  )
}

// Typographie française : les textes du cahier affichés par l'app n'ont jamais d'espace ordinaire
// avant « ? ! : ; » ni dans les guillemets (tools/parse.mjs y met une espace insécable), sinon le
// signe peut passer seul à la ligne à l'écran.
function checkFrenchSpaces({ content }) {
  const questions = content.THEME_IDS.flatMap((themeId) => content.getQuestionsOfTheme(themeId))
  const texts = [
    ...questions.flatMap((q) => [q.statement, q.explanation, ...q.options.map((o) => o.text)]),
    ...content.getAllSeries().map((series) => series.conseil ?? ''),
    ...content.getKeyPoints().map((keyPoint) => keyPoint.texte),
    ...content.getStudyTips().map((tip) => tip.texte),
    content.getSourcesNote(),
  ]
  const badTexts = texts.filter((text) => / [?!:;»]|« /.test(text))
  check(
    badTexts.length === 0,
    `typographie : espace insécable avant « ? ! : ; » et dans les guillemets, dans les ${texts.length} textes du cahier`,
  )
}

// ---------------------------------------------------------------------------
// Programme principal
// ---------------------------------------------------------------------------

if (!existsSync(PAGES_FILE)) {
  console.error(
    'tools/out/pages.txt introuvable : lancer d’abord l’étape 1 du README (extract_pdf.swift).',
  )
  process.exit(1)
}

const server = await createServer({
  root: ROOT,
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})
try {
  const app = {
    content: await server.ssrLoadModule('/src/lib/content.ts'),
    examSession: await server.ssrLoadModule('/src/lib/examSession.ts'),
    scoring: await server.ssrLoadModule('/src/lib/scoring.ts'),
    savedExam: await server.ssrLoadModule('/src/lib/savedExam.ts'),
    randomExam: await server.ssrLoadModule('/src/lib/randomExam.ts'),
    examSubject: await server.ssrLoadModule('/src/lib/examSubject.ts'),
    attempt: await server.ssrLoadModule('/src/lib/attempt.ts'),
    trainingSession: await server.ssrLoadModule('/src/lib/trainingSession.ts'),
    trainingDraw: await server.ssrLoadModule('/src/lib/trainingDraw.ts'),
    savedTraining: await server.ssrLoadModule('/src/lib/savedTraining.ts'),
    spacedReview: await server.ssrLoadModule('/src/lib/spacedReview.ts'),
    trainingTopic: await server.ssrLoadModule('/src/lib/trainingTopic.ts'),
    levelTest: await server.ssrLoadModule('/src/lib/levelTest.ts'),
    progress: await server.ssrLoadModule('/src/lib/progress.ts'),
    themeRates: await server.ssrLoadModule('/src/lib/themeRates.ts'),
    readiness: await server.ssrLoadModule('/src/lib/readiness.ts'),
    examDate: await server.ssrLoadModule('/src/lib/examDate.ts'),
    texts: await server.ssrLoadModule('/src/texts.ts'),
    guidedPath: await server.ssrLoadModule('/src/lib/guidedPath.ts'),
    signLexicon: await server.ssrLoadModule('/src/lib/signLexicon.ts'),
    questionSources: await server.ssrLoadModule('/src/lib/questionSources.ts'),
    errorReport: await server.ssrLoadModule('/src/lib/errorReport.ts'),
    illustrations: await server.ssrLoadModule('/src/lib/illustrations.ts'),
    appearance: await server.ssrLoadModule('/src/lib/appearance.ts'),
  }
  const pdfSeries = readPdfSeries(PAGES_FILE)

  console.log(
    '1. Logique d’examen (barème avec le corrigé de la Série 01, chronos, reprise, aléatoire, historique, entraînement)',
  )
  checkScoring(app, pdfSeries.get(1).answers, check)
  checkPerQuestionTimer(app, check)
  checkGlobalTimer(app, check)
  checkNoTimer(app, check)
  checkResume(app, check)
  checkRandomDraw(app, check)
  checkRandomResume(app, check)
  checkExamTimes(app, check)
  checkAttempts(app, check)
  checkBestResults(app, check)
  checkTrainingThemes(app, check)
  checkTrainingDraw(app, check)
  checkTrainingFlow(app, check)
  checkCheckedResults(app, check)
  checkTrainingResume(app, check)
  checkTrainingAttempt(app, check)
  checkMistakes(app, check)
  checkMistakeDraw(app, check)
  checkReviewCalendar(app, check)
  checkReviewReset(app, check)
  checkTrainingTopics(app, check)
  checkLevelTest(app, check)
  checkScoreHistory(app, check)
  checkDayStreak(app, check)
  checkThemeRates(app, check)
  checkReadiness(app, check)
  checkGuidedPath(app, check)
  checkExamDateParsing(app, check)
  checkDateInput(app, check)
  checkRevisionPhase(app, check)
  checkSignEntries(app, check, join(ROOT, 'public'))
  checkSignSearch(app, check)
  checkSignGroups(app, check)
  checkQuestionSources(app, check)
  checkErrorReport(app, check)
  checkIllustrations(app, check, join(ROOT, 'public'))
  checkSettingsParsing(app, check)
  checkIndexScript(app, check, ROOT)
  checkSettingsStyles(app, check, ROOT)
  checkThemeColor(app, check, ROOT)
  await checkInstallableApp(check, ROOT)
  checkPageTitles(app, check, ROOT)
  checkPanelFocus(check, ROOT)
  checkLegalTexts(app, check, ROOT)
  checkLegalAccess(check, ROOT)
  checkInterfaceSpacing(app, check)
  console.log('2. Les 80 séries et les pages Repères et conseils comparées au PDF')
  checkAllSeries(app, pdfSeries)
  checkGuidePages(app)
  checkSourcesPage(app)
  checkFrenchSpaces(app)
} finally {
  await server.close()
}

console.log(
  failureCount === 0
    ? '\nTous les contrôles sont bons.'
    : `\n${failureCount} contrôle(s) en échec.`,
)
process.exitCode = failureCount === 0 ? 0 : 1
