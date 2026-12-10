// Cadre des écrans plein écran (examen, entraînement, examen revu) : sans en-tête ni onglets,
// mais dans une zone « contenu principal » (<main>), le repère que les lecteurs d'écran
// utilisent pour aller droit au contenu (M5.3).

import { Outlet } from 'react-router'

export function FullScreenLayout() {
  return (
    <main>
      <Outlet />
    </main>
  )
}
