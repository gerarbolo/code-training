// Relecture simplifiée du texte du PDF (tools/out/pages.txt), utilisée par tools/check.mjs
// pour comparer les séries de l'app au cahier. Volontairement indépendante de
// tools/parse.mjs : on ne vérifie pas les données avec le code qui les a produites.

import { readFileSync } from 'node:fs'

// Repères de mise en page du PDF, en points (mêmes valeurs que tools/parse.mjs)
const X_QUESTION = 51.1 // numéro et énoncé d'une question
const X_OPTION = 63.9 // réponses A à D
const SAME_LINE = 2 // deux morceaux à moins de 2 pt de hauteur sont sur la même ligne (K-001)

/** Lit pages.txt : une liste de pages, chacune étant une liste de lignes { x, text }. */
function readPdfPages(pagesFile) {
  const pages = []
  for (const rawLine of readFileSync(pagesFile, 'utf8').split('\n')) {
    if (rawLine.startsWith('=== PAGE')) {
      pages.push([])
      continue
    }
    const match = rawLine.match(/^(-?[\d.]+) (-?[\d.]+) \| (.*)$/)
    if (!match || pages.length === 0) {
      continue
    }
    const line = { y: Number(match[1]), x: Number(match[2]), text: match[3].trim() }
    const previous = pages.at(-1).at(-1)
    // Une ligne du PDF peut arriver en plusieurs morceaux : on les recolle (K-001)
    if (previous && Math.abs(previous.y - line.y) <= SAME_LINE) {
      previous.text = `${previous.text} ${line.text}`
    } else {
      pages.at(-1).push(line)
    }
  }
  return pages
}

const isNear = (value, target) => Math.abs(value - target) < 3

/** Relève le début de chaque question d'une page : 1re ligne de l'énoncé et de chaque réponse. */
function readQuestionLines(lines, questions) {
  for (const line of lines) {
    const questionStart = line.text.match(/^\d{2}\. (.+)$/)
    const optionStart = line.text.match(/^[A-D]\. (.+)$/)
    if (isNear(line.x, X_QUESTION) && questionStart) {
      questions.push({ statement: questionStart[1], options: [] })
    } else if (isNear(line.x, X_OPTION) && optionStart && questions.length > 0) {
      questions.at(-1).options.push(optionStart[1])
    }
  }
}

/** Relève les bonnes réponses d'une page de corrigé, ex. « 01. Réponses : A, D | … ». */
function readAnswerLines(lines, answers) {
  for (const line of lines) {
    const match = line.text.match(/^\d{2}\. Réponses? : ([A-D](?:, [A-D])*)/)
    if (match) {
      answers.push(match[1].split(', '))
    }
  }
}

/**
 * Lit le texte du PDF (`pagesFile` = tools/out/pages.txt) et le regroupe par série :
 * numéro → { questions: [{ statement, options }], answers: [['A', 'D'], …], advice } (conseil de
 * fin de série, sur une ligne « Conseil : … » du corrigé), dans l'ordre du cahier.
 * Seule la 1re ligne de chaque énoncé et de chaque réponse est relevée : assez pour
 * reconnaître la question, sans refaire tout le travail de tools/parse.mjs.
 */
export function readPdfSeries(pagesFile) {
  const pages = readPdfPages(pagesFile)
  const seriesByNumber = new Map()
  for (const lines of pages) {
    const title = lines.find((line) => /^Série \d+ \| (Questions|Corrigé)/.test(line.text))
    if (!title) {
      continue
    }
    const [, number, kind] = title.text.match(/^Série (\d+) \| (Questions|Corrigé)/)
    if (!seriesByNumber.has(Number(number))) {
      seriesByNumber.set(Number(number), { questions: [], answers: [], advice: null })
    }
    const series = seriesByNumber.get(Number(number))
    if (kind === 'Questions') {
      readQuestionLines(lines, series.questions)
    } else {
      readAnswerLines(lines, series.answers)
      const adviceLine = lines.find((line) => line.text.startsWith('Conseil : '))
      if (adviceLine) {
        series.advice = adviceLine.text.slice('Conseil : '.length)
      }
    }
  }
  return seriesByNumber
}

// En-tête et pied de chaque page du cahier, à ignorer
const isHeaderOrFooter = (text) =>
  text === 'CODE TRAINING / PERMIS B' || /^CAHIER D.ENTRAÎNEMENT •/.test(text)

/**
 * Lignes de texte de la page n° `pageNumber` du PDF (1 = couverture), sans en-tête ni pied de
 * page : sert à comparer les pages « Mode d'emploi et conseils » (p. 2) et « Repères
 * essentiels » (p. 3) à ce que l'app affiche (M4.1).
 */
export function readPdfPageLines(pagesFile, pageNumber) {
  const page = readPdfPages(pagesFile)[pageNumber - 1] ?? []
  return page.map((line) => line.text).filter((text) => !isHeaderOrFooter(text))
}
