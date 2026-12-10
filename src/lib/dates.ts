// Calculs de jours du calendrier, à l'heure de l'appareil : partagés par la répétition
// espacée (dates de rappel) et le tableau de bord (jours d'entraînement de suite).

/** Minuit (heure de l'appareil) du jour de `timestamp`, plus `days` jours (négatif : avant). */
export function startOfDayPlus(timestamp: number, days: number): number {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + days) // setDate gère les changements d'heure été / hiver
  return date.getTime()
}
