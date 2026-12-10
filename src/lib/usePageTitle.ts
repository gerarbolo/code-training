// Accessibilité (M5.3) : titre d'onglet propre à chaque écran (« Séries · Code Training »).
// Les lecteurs d'écran l'annoncent à chaque changement d'écran, et il distingue les onglets
// du navigateur (WCAG 2.4.2, page titrée).

import { useEffect } from 'react'
import { texts } from '../texts'

/** Titre de l'onglet : `pageTitle` suivi du nom de l'app, ou le nom seul si `null` (Accueil). */
export function usePageTitle(pageTitle: string | null) {
  useEffect(() => {
    document.title = texts.pageTitle(pageTitle)
  }, [pageTitle])
}
