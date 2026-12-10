// Transforme le texte extrait du PDF (tools/out/pages.txt) en données pour l'app.
// Usage : node tools/parse.mjs
//
// Entrée  : tools/out/pages.txt (produit par tools/extract_pdf.swift)
// Sorties : src/data/questions.json   banque de questions uniques
//           src/data/series.json      les 80 séries (références vers la banque)
//           src/data/reperes.json     fiches « Repères essentiels » (p. 3)
//           src/data/conseils.json    mode d'emploi (p. 2)
//           src/data/sources.json     sources officielles (p. 6)
//           tools/out/rapport.md      contrôles et anomalies à relire
//
// Images : si public/images/panneaux/<id>.png existe (découpé par
// tools/crop_signs.swift), le champ « image » de la question pointe dessus.
// Chaîne complète : extract_pdf.swift → parse.mjs → crop_signs.swift → parse.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { classify, THEMES } from './themes.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const IN = join(ROOT, 'tools/out/pages.txt')
const DATA = join(ROOT, 'src/data')
const REPORT = join(ROOT, 'tools/out/rapport.md')

const LETTERS = ['A', 'B', 'C', 'D']
const QUESTIONS_PER_SERIES = 40
const SERIES_COUNT = 80

// Repères de mise en page du PDF (en points)
const X_QUESTION = 51.1 // numéro de question, énoncé, corrigé
const X_OPTION = 63.9 // options A–D
const SAME_LINE = 2 // écart vertical max entre deux morceaux d'une même ligne

const anomalies = []
const warn = (where, msg) => anomalies.push(`- **${where}** : ${msg}`)

// ---------------------------------------------------------------------------
// 1. Lecture : pages → lignes { y, x, text }, morceaux d'une même ligne fusionnés
// ---------------------------------------------------------------------------
function readPages(file) {
  const pages = []
  let current = null
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const head = raw.match(/^=== PAGE (\d+) ===$/)
    if (head) {
      current = { n: Number(head[1]), lines: [] }
      pages.push(current)
      continue
    }
    const m = raw.match(/^(-?[\d.]+) (-?[\d.]+) \| (.*)$/)
    if (!m || !current) continue
    const line = { y: Number(m[1]), x: Number(m[2]), text: m[3].trim() }
    const prev = current.lines.at(-1)
    if (prev && Math.abs(prev.y - line.y) <= SAME_LINE) {
      prev.text = `${prev.text} ${line.text}`.replace(/\s+/g, ' ').trim()
    } else {
      current.lines.push(line)
    }
  }
  return pages
}

const isHeaderOrFooter = (t) =>
  t === 'CODE TRAINING / PERMIS B' || /^CAHIER D.ENTRAÎNEMENT •/.test(t)

const near = (a, b) => Math.abs(a - b) < 3

// ---------------------------------------------------------------------------
// 2. Pages de questions et de corrigés
// ---------------------------------------------------------------------------
function parseQuestionPage(page, seriesNo, out) {
  let q = null
  for (const line of page.lines) {
    const t = line.text
    if (isHeaderOrFooter(t) || /^EXAMEN BLANC •/.test(t)) continue
    if (/^Série \d+ \| Questions/.test(t)) continue

    const start = t.match(/^(\d{2})\. (.*)$/)
    if (near(line.x, X_QUESTION) && start) {
      q = {
        no: Number(start[1]),
        statement: start[2],
        options: [],
        page: page.n,
        lastStatementY: line.y,
      }
      out.push(q)
      continue
    }
    if (!q) {
      warn(`Série ${seriesNo}, p. ${page.n}`, `ligne ignorée avant la 1re question : « ${t} »`)
      continue
    }

    const opt = t.match(/^([A-D])\. (.*)$/)
    if (near(line.x, X_OPTION) && opt) {
      if (q.options.length === 0) q.firstOptionY = line.y
      q.options.push({ key: opt[1], text: opt[2] })
    } else if (near(line.x, X_OPTION) && q.options.length) {
      q.options.at(-1).text += ` ${t}` // option sur plusieurs lignes
    } else if (near(line.x, X_QUESTION) && q.options.length === 0) {
      q.statement += ` ${t}` // énoncé sur plusieurs lignes
      q.lastStatementY = line.y
    } else {
      warn(`Série ${seriesNo} Q${q.no}, p. ${page.n}`, `ligne non classée : « ${t} »`)
    }
  }
}

function parseCorrectionPage(page, seriesNo, out, series) {
  let c = null
  let stop = false
  for (const line of page.lines) {
    const t = line.text
    if (isHeaderOrFooter(t) || /^CORRECTION •/.test(t) || /^Série \d+ \| Corrigé/.test(t)) continue
    const advice = t.match(/^Conseil : (.*)$/)
    if (advice) {
      series.conseil = advice[1]
      stop = true
      c = null
      continue
    }
    if (/^Résultat :/.test(t)) {
      stop = true
      continue
    }
    if (stop) {
      if (series.conseil) series.conseil += ` ${t}`
      continue
    }
    const m = t.match(/^(\d{2})\. Réponses? : ([A-D](?:, [A-D])*) \|\s*(.*)$/)
    if (m) {
      c = { no: Number(m[1]), answers: m[2].split(', '), explanation: m[3] }
      out.push(c)
    } else if (c) {
      c.explanation = `${c.explanation} ${t}`.trim()
    } else {
      warn(`Série ${seriesNo} corrigé, p. ${page.n}`, `ligne ignorée : « ${t} »`)
    }
  }
}

// ---------------------------------------------------------------------------
// 3. Pages d'introduction
// ---------------------------------------------------------------------------
// Sur les pages 2 et 3, un intertitre est suivi d'un écart d'environ 22 pt ;
// les lignes d'un paragraphe sont espacées de 16 pt, la fin d'un paragraphe de 29 pt.
function parseSections(page, skipTitles) {
  const lines = page.lines.filter((l) => !isHeaderOrFooter(l.text)).slice(skipTitles)
  const sections = []
  lines.forEach((line, i) => {
    const gap = i + 1 < lines.length ? line.y - lines[i + 1].y : 0
    if (gap > 20 && gap < 25) sections.push({ titre: line.text.replace(/^\d+\. /, ''), texte: '' })
    else if (sections.length) sections.at(-1).texte = `${sections.at(-1).texte} ${line.text}`.trim()
  })
  return sections.map((section) => ({ titre: section.titre, texte: frenchSpaces(section.texte) }))
}

function parseSources(page) {
  const lines = page.lines.filter((l) => !isHeaderOrFooter(l.text)).map((l) => l.text)
  const sources = []
  for (let i = 0; i < lines.length - 1; i++) {
    if (/^https?:\/\//.test(lines[i + 1]) && lines[i].includes('•')) {
      const [organisme, ...rest] = lines[i].split('•').map((s) => s.trim())
      sources.push({ organisme, titre: rest.join(' • '), url: lines[i + 1] })
    }
  }
  const note = frenchSpaces(
    lines.slice(lines.findIndex((l) => /^Principales règles/.test(l))).join(' '),
  )
  return { sources, note }
}

// ---------------------------------------------------------------------------
// 4. Normalisation et dédoublonnage
// ---------------------------------------------------------------------------
const norm = (s) =>
  s.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase()

// Typographie française : espace insécable (\u00a0) avant « ? ! : ; » et à l'intérieur des
// guillemets, pour que le signe ne passe pas seul au début de la ligne suivante à l'écran.
const NBSP = '\u00a0'
const frenchSpaces = (s) => s.replace(/ ([?!:;»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`)

const tidy = (s) =>
  frenchSpaces(
    s
      .replace(/\s+/g, ' ')
      .replace(/ ([,.])/g, '$1')
      .trim(),
  )

// Questions « panneau » : même énoncé pour des panneaux différents, donc la clé
// doit inclure les bonnes réponses et l'explication (qui décrit le panneau).
const SIGN_RE = /\b(ce|cette) (panneau|panonceau|signal|marquage|feu|balise|borne)\b/i

function dedupKey(q) {
  const opts = q.options.map((o) => norm(o.text)).sort()
  const good = q.answers.map((k) => norm(q.options.find((o) => o.key === k)?.text ?? '')).sort()
  const parts = [norm(q.statement), opts.join('|'), good.join('|')]
  if (SIGN_RE.test(q.statement)) parts.push(norm(q.explanation))
  return parts.join('§')
}

// ---------------------------------------------------------------------------
// 5. Programme principal
// ---------------------------------------------------------------------------
const pages = readPages(IN)
const series = new Map() // no → { no, questions: [], corrections: [] }

for (const page of pages) {
  const title = page.lines.find((l) => /^Série \d+ \| (Questions|Corrigé)/.test(l.text))
  if (!title) continue
  const [, no, kind] = title.text.match(/^Série (\d+) \| (Questions|Corrigé)/)
  const s = series.get(Number(no)) ?? { no: Number(no), questions: [], corrections: [] }
  series.set(s.no, s)
  if (kind === 'Questions') parseQuestionPage(page, s.no, s.questions)
  else parseCorrectionPage(page, s.no, s.corrections, s)
}

// Fusion questions + corrigés, contrôles
const bank = new Map() // clé → question de la banque
const seriesOut = []
let total = 0

for (const s of [...series.values()].sort((a, b) => a.no - b.no)) {
  const where = `Série ${String(s.no).padStart(2, '0')}`
  if (s.questions.length !== QUESTIONS_PER_SERIES)
    warn(where, `${s.questions.length} questions au lieu de 40`)
  if (s.corrections.length !== QUESTIONS_PER_SERIES)
    warn(where, `${s.corrections.length} corrigés au lieu de 40`)

  const items = []
  s.questions.forEach((q, i) => {
    const w = `${where} Q${String(q.no).padStart(2, '0')}`
    if (q.no !== i + 1) warn(w, `numérotation inattendue (position ${i + 1})`)
    const c = s.corrections.find((x) => x.no === q.no)
    if (!c) {
      warn(w, 'corrigé introuvable')
      return
    }
    if (q.options.length !== 4 || q.options.some((o, k) => o.key !== LETTERS[k])) {
      warn(w, `options A–D incomplètes (${q.options.map((o) => o.key).join('')})`)
    }
    if (!c.answers.length || c.answers.some((a) => !LETTERS.includes(a)))
      warn(w, `réponses invalides : ${c.answers}`)
    if (!c.explanation) warn(w, 'explication vide')
    else if (/^[a-zà-ÿ]/.test(c.explanation) || c.explanation.length < 25) {
      warn(w, `explication suspecte : « ${c.explanation} »`)
    }

    const full = {
      statement: tidy(q.statement),
      options: q.options.map((o) => ({ key: o.key, text: tidy(o.text) })),
      answers: c.answers,
      explanation: tidy(c.explanation),
    }
    const key = dedupKey(full)
    let entry = bank.get(key)
    if (!entry) {
      const needsImage = SIGN_RE.test(full.statement) ? 'panneau' : null
      entry = {
        id: '',
        statement: full.statement,
        options: full.options,
        answers: full.answers,
        explanation: full.explanation,
        theme: null,
        needsImage,
        image: null,
        // Emplacement du dessin dans le PDF (pour le retrouver ou le découper)
        pdf: needsImage
          ? { page: q.page, top: q.lastStatementY, bottom: q.firstOptionY }
          : { page: q.page },
        // Contrôle : une même question (même énoncé, mêmes réponses) qui aurait des
        // explications différentes selon les séries. Cela trahirait deux questions
        // distinctes fusionnées par erreur ; le nombre de cas est donné dans le rapport.
        explanationVariants: [],
      }
      bank.set(key, entry)
    } else if (
      norm(entry.explanation) !== norm(full.explanation) &&
      !entry.explanationVariants.some((v) => norm(v) === norm(full.explanation))
    ) {
      entry.explanationVariants.push(full.explanation)
    }
    // Ordre d'affichage dans la série : quelle option de la banque est en A, B, C, D
    const order = full.options.map(
      (o) => entry.options.find((b) => norm(b.text) === norm(o.text))?.key ?? '?',
    )
    if (order.includes('?')) warn(w, 'options différentes de la question de la banque')
    items.push({ entry, order })
    total++
  })
  seriesOut.push({ no: s.no, conseil: s.conseil ? tidy(s.conseil) : null, items })
}

if (series.size !== SERIES_COUNT)
  warn('Global', `${series.size} séries trouvées au lieu de ${SERIES_COUNT}`)

// Identifiants stables, thèmes
const questions = [...bank.values()]
questions.forEach((q, i) => {
  q.id = `Q${String(i + 1).padStart(4, '0')}`
  q.theme = classify(q)
  const signFile = `images/panneaux/${q.id}.png`
  if (q.needsImage && existsSync(join(ROOT, 'public', signFile))) q.image = `/${signFile}`
  if (!q.explanationVariants.length) delete q.explanationVariants
})

// Répartition par série. Le PDF annonce 4 questions par thème et par série,
// mais le thème n'y est pas écrit : notre classement par mots-clés ne peut pas
// reproduire exactement cette répartition. On mesure l'écart.
const perSeries = Object.fromEntries(THEMES.map((t) => [t.id, []]))
let exactSeries = 0
for (const s of seriesOut) {
  const count = Object.fromEntries(THEMES.map((t) => [t.id, 0]))
  s.items.forEach(({ entry }) => {
    count[entry.theme] = (count[entry.theme] ?? 0) + 1
  })
  THEMES.forEach((t) => perSeries[t.id].push(count[t.id]))
  if (THEMES.every((t) => count[t.id] === 4)) exactSeries++
}
const avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)

// ---------------------------------------------------------------------------
// 6. Écriture
// ---------------------------------------------------------------------------
const unclassified = questions.filter((q) => q.theme === 'inconnu')

// Des données avec anomalies (question non classée, corrigé manquant…) feraient planter
// l'app ou afficheraient un thème vide (Docs/KNOWLEDGES.md K-004). Dans ce cas, on
// n'écrit PAS src/data/ : l'app garde les dernières données correctes, et seul le rapport
// est mis à jour pour expliquer le problème.
const hasProblems = anomalies.length > 0 || unclassified.length > 0

if (!hasProblems) {
  mkdirSync(DATA, { recursive: true })
  const write = (name, data) =>
    writeFileSync(join(DATA, name), `${JSON.stringify(data, null, 2)}\n`)

  write('questions.json', questions)
  write(
    'series.json',
    seriesOut.map((s) => ({
      id: `S${String(s.no).padStart(2, '0')}`,
      no: s.no,
      conseil: s.conseil,
      questions: s.items.map(({ entry, order }) => ({ id: entry.id, order })),
    })),
  )
  const page = (n) => pages.find((p) => p.n === n)
  write('reperes.json', parseSections(page(3), 2))
  write('conseils.json', parseSections(page(2), 2))
  write('sources.json', parseSources(page(6)))
}

// Rapport
const byTheme = THEMES.map((t) => {
  const qs = questions.filter((q) => q.theme === t.id)
  const ps = perSeries[t.id]
  return `| ${t.id} | ${t.label} | ${qs.length} | ${avg(ps)} | ${Math.min(...ps)}–${Math.max(...ps)} |`
})
const signs = questions.filter((q) => q.needsImage)
const report = `# Rapport d'extraction

Généré par \`node tools/parse.mjs\` le ${new Date().toISOString().slice(0, 10)}.

## Chiffres
- Séries : ${seriesOut.length} / ${SERIES_COUNT}
- Questions lues : ${total} / ${SERIES_COUNT * QUESTIONS_PER_SERIES}
- Questions uniques (banque) : ${questions.length}
- Questions « panneau » : ${signs.length} (dont ${signs.filter((q) => q.image).length} avec image découpée du PDF)
- Questions avec plusieurs explications différentes : ${questions.filter((q) => q.explanationVariants).length}
- Anomalies : ${anomalies.length}
${hasProblems ? "\n**⚠️ src/data/ n'a PAS été mis à jour** : corriger les anomalies ci-dessous puis relancer.\n" : ''}
## Répartition par thème
Classement par mots-clés (\`tools/themes.mjs\`). Le PDF annonce 4 questions par thème et par série ;
séries qui respectent exactement cette répartition avec notre classement : ${exactSeries} / ${seriesOut.length}.

| Thème | Libellé | Questions (banque) | Moyenne par série | Min–max par série |
|---|---|---|---|---|
${byTheme.join('\n')}
| inconnu | Non classées | ${unclassified.length} | | |

## Anomalies
${anomalies.length ? anomalies.join('\n') : 'Aucune.'}

## Questions non classées
${unclassified.map((q) => `- ${q.id} : ${q.statement}`).join('\n') || 'Aucune.'}
`
writeFileSync(REPORT, report)

console.log(
  `${seriesOut.length} séries, ${total} questions lues, ${questions.length} uniques, ${signs.length} panneaux, ${anomalies.length} anomalies, ${unclassified.length} non classées, ${exactSeries}/80 séries à 4×10.`,
)

// Code de sortie en erreur : la commande s'affiche en échec dans le terminal
// et une chaîne de commandes enchaînées avec « && » s'arrête ici.
if (hasProblems) {
  console.error('ERREUR : données NON écrites dans src/data/. Voir tools/out/rapport.md.')
  process.exitCode = 1
}
