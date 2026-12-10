// Types du contenu de l'app : questions et séries extraites du cahier PDF.
// Ils décrivent les champs de src/data/ qu'utilise l'app (voir Docs/ARCHITECTURE.md,
// « Modèle de données du contenu »). Le champ `pdf` de questions.json n'y figure pas :
// il ne sert qu'aux outils (tools/crop_signs.swift, pour découper les panneaux).

/** Lettre d'une réponse, de A à D. */
export type Letter = 'A' | 'B' | 'C' | 'D'

/** Identifiant d'un des 10 thèmes de l'épreuve (voir Docs/CONTENU.md). */
export type ThemeId =
  | 'circulation'
  | 'conducteur'
  | 'route'
  | 'usagers'
  | 'notions'
  | 'secours'
  | 'vehicule'
  | 'mecanique'
  | 'securite'
  | 'environnement'

/** Une réponse proposée, avec sa lettre dans la banque de questions. */
export type Option = {
  key: Letter
  text: string
}

/** Une question de la banque (src/data/questions.json). */
export type Question = {
  id: string // "Q0001" à "Q0500" : ne change jamais
  statement: string
  options: Option[] // ordre de la banque, pas forcément celui de la série
  answers: Letter[] // bonnes réponses, en lettres de la banque
  explanation: string
  theme: ThemeId
  needsImage: 'panneau' | null
  image: string | null // chemin de l'image, ex. "/images/panneaux/Q0002.png"
}

/** Une question placée dans une série, avec l'ordre d'affichage de ses réponses. */
export type SeriesItem = {
  id: string // identifiant de la question dans la banque
  order: Letter[] // order[0] = lettre de la banque affichée en A, order[1] en B, etc.
}

/**
 * Une fiche du cahier, reprise mot pour mot : « Repères essentiels » (p. 3, reperes.json) ou
 * conseil du mode d'emploi (p. 2, conseils.json). Noms de champs en français, comme dans le JSON.
 */
export type GuideSection = {
  titre: string
  texte: string
}

/**
 * Une source officielle de la page « Sources et limites » du cahier (p. 6, sources.json),
 * ex. { organisme: "Service Public", titre: "vitesse au volant", url: "https://…" }.
 */
export type OfficialSource = {
  organisme: string
  titre: string
  url: string
}

/** Contenu de sources.json : les 9 sources et la note « Sources et limites » du cahier. */
export type SourcesPage = {
  sources: OfficialSource[]
  note: string
}

/** Une des 80 séries du cahier (src/data/series.json). */
export type Series = {
  id: string // "S01" à "S80"
  no: number
  conseil: string | null // conseil affiché en fin de série
  questions: SeriesItem[] // 40 questions
}
