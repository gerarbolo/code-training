// Contrôles du lexique des panneaux (F-023, M4.2) : les 30 panneaux, leur nom (bonne réponse
// de leur question), leur image, leur famille officielle ; la recherche par mot-clé ; le rangement
// par famille. Appelé par tools/check.mjs, qui fournit les modules de l'app et la fonction `check`.

import { existsSync } from 'node:fs'
import { join } from 'node:path'

// Nombre de panneaux par famille, vérifié dans l'IISR le 2026-12-10 (voir src/lib/signLexicon.ts)
const EXPECTED_FAMILY_SIZES = {
  danger: 3,
  priority: 5,
  prohibition: 13,
  obligation: 1,
  endOfProhibition: 7,
  indication: 1,
}

/** Les 30 panneaux : nom = la seule bonne réponse, image présente, famille attendue. */
export function checkSignEntries({ signLexicon, content }, check, publicDir) {
  const signs = signLexicon.getSignEntries()
  const questions = content.getSignQuestions()
  const namesMatch = signs.every((sign) => {
    const question = questions.find((candidate) => candidate.id === sign.questionId)
    const goodOptions = question.options.filter((option) => question.answers.includes(option.key))
    return goodOptions.length === 1 && goodOptions[0].text === sign.name
  })
  const imagesExist = signs.every((sign) => existsSync(join(publicDir, sign.image)))
  const familySizesMatch = signLexicon.SIGN_FAMILIES.every(
    (family) =>
      signs.filter((sign) => sign.family === family).length === EXPECTED_FAMILY_SIZES[family],
  )
  check(
    signs.length === 30 && namesMatch && imagesExist && familySizesMatch,
    'lexique des panneaux : 30 panneaux, nom = la seule bonne réponse, image présente, 6 familles (3, 5, 13, 1, 7, 1)',
  )
}

/** Recherche : sans accents ni majuscules, tous les mots demandés, famille comprise. */
export function checkSignSearch({ signLexicon, texts }, check) {
  const signs = signLexicon.getSignEntries()
  const familyName = (family) => texts.texts.signs.families[family]
  const found = (query) =>
    signLexicon
      .filterSigns(signs, query, familyName)
      .map((sign) => sign.questionId)
      .sort()
      .join(',')
  check(
    found('') ===
      signs
        .map((sign) => sign.questionId)
        .sort()
        .join(',') &&
      found('  ARRET ') === 'Q0128,Q0214,Q0320' && // Q0320 : « m’arrête » dans l’explication
      found("dos d'ane") === 'Q0091' &&
      found('90') === 'Q0130,Q0142' &&
      found('fin 90') === 'Q0142' &&
      found('stationnement') === 'Q0053,Q0128,Q0354' &&
      found('danger') === 'Q0091,Q0185,Q0312' &&
      found('zzz') === '',
    'lexique des panneaux : recherche sans accents ni majuscules, tous les mots, nom de famille compris',
  )
}

/** Rangement : familles dans l'ordre officiel, familles vides omises, 30 avant 130 km/h. */
export function checkSignGroups({ signLexicon }, check) {
  const signs = signLexicon.getSignEntries()
  const groups = signLexicon.groupSignsByFamily(signs)
  const speeds = groups
    .find((group) => group.family === 'prohibition')
    .signs.filter((sign) => sign.name.startsWith('Vitesse maximale'))
    .map((sign) => sign.name.match(/\d+/)[0])
    .join(',')
  const onlyIndication = signLexicon.groupSignsByFamily(
    signs.filter((sign) => sign.family === 'indication'),
  )
  check(
    groups.map((group) => group.family).join(',') === signLexicon.SIGN_FAMILIES.join(',') &&
      speeds === '30,50,70,80,90,110,130' &&
      onlyIndication.length === 1,
    'lexique des panneaux : familles dans l’ordre officiel, familles vides omises, vitesses de 30 à 130',
  )
}
