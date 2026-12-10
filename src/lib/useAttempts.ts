// Charge l'historique (examens et séances) pour un écran : liste des séries, Thèmes, Historique.
// La lecture dans le navigateur prend un instant : `null` tant qu'elle n'est pas finie.

import { useEffect, useState } from 'react'
import type { Attempt } from './attempt'
import { loadAttempts } from './history'

export function useAttempts(): Attempt[] | null {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null)
  useEffect(() => {
    let isCurrent = true // évite de mettre à jour un écran déjà quitté
    loadAttempts().then((loaded) => {
      if (isCurrent) setAttempts(loaded)
    })
    return () => {
      isCurrent = false
    }
  }, [])
  return attempts
}
