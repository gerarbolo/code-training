// Typographie française de tous les textes de l'interface (src/texts.ts, audit n°04, CLA-01) :
// espace insécable (\u00a0) avant « : ; ! ? » et à l'intérieur des guillemets, pour que le signe
// ne se retrouve jamais seul en début de ligne sur un petit écran. Les textes du cahier ont leur
// propre contrôle (checkFrenchSpaces) ; les textes légaux, un contrôle plus strict (check-legal).
// Appelé par tools/check.mjs, qui fournit la fonction `check`.

/**
 * Tous les textes de l'objet `texts`, avec leur chemin (ex. « texts.exam.why »). Les textes qui
 * sont des fonctions (ex. `scoreLabel(score, total)`) sont appelés avec des nombres d'exemple ;
 * ceux qui attendent autre chose (une fiche d'examen…) sont ignorés.
 */
function collectInterfaceTexts(value, path, found) {
  if (typeof value === 'string') {
    found.push({ path, text: value })
  } else if (typeof value === 'function') {
    try {
      const text = value(1, 2, 3, 4)
      if (typeof text === 'string') found.push({ path: `${path}()`, text })
    } catch {
      // Fonction qui n'accepte pas des nombres : ses textes fixes restent vérifiés à la lecture
    }
  } else if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      collectInterfaceTexts(child, `${path}.${key}`, found)
    }
  }
  return found
}

/** Aucune espace ordinaire avant « : ; ! ? » ni à l'intérieur des guillemets. */
export function checkInterfaceSpacing({ texts }, check) {
  const all = collectInterfaceTexts(texts.texts, 'texts', [])
  const badSpacing = all.filter(({ text }) => / [;:!?»]|« /.test(text))
  badSpacing
    .slice(0, 5)
    .forEach(({ path, text }) =>
      console.log(`         espace à revoir : ${path} « ${text.slice(0, 50)} »`),
    )
  check(
    badSpacing.length === 0,
    `textes de l’interface : espace insécable avant « : ; ! ? » et dans les guillemets (${all.length} textes)`,
  )
}
