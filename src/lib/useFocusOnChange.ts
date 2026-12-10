// Accessibilité : place le focus sur le titre d'un écran quand il s'affiche ou change,
// pour qu'un lecteur d'écran annonce le nouveau contenu (« Question 3 sur 40 », « Feu vert ! »).

import { useEffect, useRef } from 'react'

/**
 * Renvoie une référence à poser sur un titre qui a `tabIndex={-1}`.
 * Le focus y est placé à l'affichage, puis chaque fois que `trigger` change
 * (ex. le numéro de la question). Sans `trigger`, seulement à l'affichage.
 */
export function useFocusOnChange(trigger?: unknown) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus()
  }, [trigger])
  return headingRef
}
