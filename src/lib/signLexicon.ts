// Lexique des panneaux (F-023, M4.2) : les 30 panneaux du cahier, chacun avec son nom (la bonne
// réponse de sa question), l'explication du cahier et sa famille officielle. Recherche par mot-clé
// et rangement par famille. Logique pure, sans affichage.

import { getSignQuestions } from './content'

// Familles officielles, dans l'ordre de l'Instruction interministérielle sur la signalisation
// routière (IISR, 1re partie, art. 3-1) : danger (A), intersection et priorité (AB), puis les
// panneaux de prescription (B) : interdiction, obligation, fin de prescription ; indication (C).
export const SIGN_FAMILIES = [
  'danger',
  'priority',
  'prohibition',
  'obligation',
  'endOfProhibition',
  'indication',
] as const

export type SignFamily = (typeof SIGN_FAMILIES)[number]

// Le cahier ne donne pas les familles : chaque panneau est rattaché à la partie de l'IISR qui le
// définit (vérifié le 2026-12-10 dans les parties 2 à 5). Clé : question du panneau.
const FAMILY_OF_SIGN: Record<string, SignFamily> = {
  // 2e partie, danger
  Q0091: 'danger', // A2b, ralentisseur de type dos-d'âne (art. 28-1)
  Q0312: 'danger', // chaussée rétrécie à droite (art. 29)
  Q0185: 'danger', // A18, circulation dans les deux sens (art. 40-4)
  // 3e partie, intersection et priorité
  Q0242: 'priority', // AB1, intersection avec priorité à droite
  Q0320: 'priority', // AB3a, Cédez le passage
  Q0214: 'priority', // AB4, Stop
  Q0379: 'priority', // AB6, route prioritaire
  Q0002: 'priority', // AB7, fin de route prioritaire
  // 4e partie, chapitre 2 : panneaux d'interdiction (la zone 30 y figure, art. 63-1)
  Q0348: 'prohibition', // B0, circulation interdite (art. 50)
  Q0171: 'prohibition', // B1, sens interdit (art. 50-1)
  Q0354: 'prohibition', // B6a1, stationnement interdit (art. 55)
  Q0128: 'prohibition', // B6d, arrêt et stationnement interdits (art. 55-3)
  Q0393: 'prohibition', // B14, vitesse maximale (art. 63), de 30 à 130 km/h
  Q0365: 'prohibition',
  Q0307: 'prohibition',
  Q0290: 'prohibition',
  Q0130: 'prohibition',
  Q0331: 'prohibition',
  Q0253: 'prohibition',
  Q0361: 'prohibition', // B30, zone 30 (art. 63-1)
  Q0381: 'prohibition', // B15, céder le passage au sens inverse (art. 64)
  // 4e partie, chapitre 3 : panneaux d'obligation
  Q0098: 'obligation', // direction obligatoire (art. 65)
  // 4e partie, chapitre 4 : fin de prescription ; ici, fins de limitation de vitesse
  Q0310: 'endOfProhibition', // B33 (art. 68-2), de 30 à 130 km/h
  Q0259: 'endOfProhibition',
  Q0332: 'endOfProhibition',
  Q0282: 'endOfProhibition',
  Q0142: 'endOfProhibition',
  Q0352: 'endOfProhibition',
  Q0168: 'endOfProhibition',
  // 5e partie, indication
  Q0053: 'indication', // C1a, stationnement
}

export type SignEntry = {
  questionId: string // ex. "Q0214"
  image: string // ex. "/images/panneaux/Q0214.png"
  name: string // ex. "Arrêt obligatoire"
  explanation: string // explication du cahier
  family: SignFamily
}

export type SignGroup = {
  family: SignFamily
  signs: SignEntry[]
}

// Les panneaux du lexique : une entrée par question à panneau de la banque.
// Le nom est la bonne réponse (une seule par question panneau, vérifié par npm run check).
export function getSignEntries(): SignEntry[] {
  const entries: SignEntry[] = []
  for (const question of getSignQuestions()) {
    const goodOption = question.options.find((option) => question.answers.includes(option.key))
    const family = FAMILY_OF_SIGN[question.id]
    // Un nouveau panneau sans famille est une erreur de contenu (aussi détectée par npm run check)
    if (question.image === null || goodOption === undefined || family === undefined) {
      throw new Error(`Panneau incomplet dans le lexique : ${question.id}`)
    }
    entries.push({
      questionId: question.id,
      image: question.image,
      name: goodOption.text,
      explanation: question.explanation,
      family,
    })
  }
  return entries
}

// Texte comparable pour la recherche : minuscules, sans accents, apostrophes droites.
// Ainsi « dos d'ane » trouve « dos-d’âne » et « ARRET » trouve « Arrêt ».
export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // accents détachés par NFD
    .replace(/[\u2018\u2019]/g, "'") // apostrophes typographiques ‘ ’
    .replace(/-/g, ' ')
    .toLowerCase()
}

// Panneaux dont le nom, l'explication ou la famille contiennent tous les mots cherchés.
// Entrées : les panneaux, la recherche tapée, le nom affiché de chaque famille.
// Une recherche vide renvoie tous les panneaux.
export function filterSigns(
  signs: SignEntry[],
  query: string,
  familyName: (family: SignFamily) => string,
): SignEntry[] {
  const words = normalizeForSearch(query).split(/\s+/).filter(Boolean)
  return signs.filter((sign) => {
    const searchable = normalizeForSearch(
      `${sign.name} ${sign.explanation} ${familyName(sign.family)}`,
    )
    return words.every((word) => searchable.includes(word))
  })
}

// Range les panneaux par famille, dans l'ordre officiel ; les familles vides sont omises.
// Dans une famille, ordre alphabétique avec les nombres dans l'ordre (30 avant 110 km/h).
export function groupSignsByFamily(signs: SignEntry[]): SignGroup[] {
  const groups: SignGroup[] = []
  for (const family of SIGN_FAMILIES) {
    const familySigns = signs
      .filter((sign) => sign.family === family)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true }))
    if (familySigns.length > 0) groups.push({ family, signs: familySigns })
  }
  return groups
}
