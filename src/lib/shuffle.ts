// Mélange au hasard, utilisé par les tirages (examen aléatoire, séances d'entraînement).

/**
 * Renvoie une copie de `list` mélangée (mélange de Fisher-Yates : chaque ordre a la même chance).
 * `random` renvoie un nombre entre 0 (inclus) et 1 (exclu), comme Math.random ; il peut être
 * remplacé dans les contrôles automatiques pour obtenir un tirage reproductible.
 */
export function shuffle<T>(list: T[], random: () => number): T[] {
  const result = [...list]
  for (let index = result.length - 1; index > 0; index--) {
    // On échange l'élément `index` avec un élément pris au hasard parmi ceux d'avant (ou lui-même)
    const otherIndex = Math.floor(random() * (index + 1))
    const swapped = result[index]
    result[index] = result[otherIndex]
    result[otherIndex] = swapped
  }
  return result
}
