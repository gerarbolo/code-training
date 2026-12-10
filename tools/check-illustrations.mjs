// Contrôles des images (F-034, F-035, M4.5) : chaque schéma prévu existe et a son texte
// alternatif ; aucun fichier d'image n'est présent sans être utilisé (et donc crédité) ;
// les panneaux du dossier correspondent exactement aux questions à panneau.
// Appelé par tools/check.mjs, qui fournit les modules de l'app et la fonction `check`.

import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const sorted = (list) => [...list].sort().join(',')

/** Schémas et panneaux : fichiers, questions et textes alternatifs concordent. */
export function checkIllustrations({ illustrations, content, texts }, check, publicDir) {
  const schemaFiles = readdirSync(join(publicDir, 'images', 'schemas'))
  const signFiles = readdirSync(join(publicDir, 'images', 'panneaux'))
  const imageFolders = readdirSync(join(publicDir, 'images'))
  const ids = illustrations.ILLUSTRATED_QUESTION_IDS
  const questionIds = new Set(
    content.THEME_IDS.flatMap((themeId) => content.getQuestionsOfTheme(themeId)).map((q) => q.id),
  )
  const altTexts = texts.texts.illustrations
  check(
    sorted(imageFolders) === 'panneaux,schemas' &&
      sorted(schemaFiles) === sorted(ids.map((id) => `${id}.svg`)) &&
      ids.every((id) => questionIds.has(id) && altTexts[id]?.startsWith('Schéma')) &&
      Object.keys(altTexts).length === ids.length &&
      sorted(signFiles) === sorted(content.getSignQuestions().map((q) => `${q.id}.png`)) &&
      ids.every((id) => !content.getSignQuestions().some((q) => q.id === id)),
    'images : 9 schémas présents avec leur texte alternatif, 30 panneaux, aucun fichier en trop (tous crédités)',
  )
}
