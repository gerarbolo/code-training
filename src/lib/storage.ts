// Petit accès au stockage du navigateur (localStorage), utilisé pour l'examen en cours
// et le dernier chrono choisi. Le stockage peut être refusé (navigation privée stricte,
// réglages du navigateur) : l'app continue alors de marcher, sans rien retenir.

/** Lit une valeur enregistrée, ou null si absente ou illisible. */
export function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Enregistre une valeur ; sans effet si le navigateur refuse. */
export function writeItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Stockage refusé ou plein : l'examen continue, il ne pourra simplement pas être repris
  }
}

/** Efface une valeur enregistrée. */
export function removeItem(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Rien à faire : sans stockage, il n'y avait rien d'enregistré
  }
}
