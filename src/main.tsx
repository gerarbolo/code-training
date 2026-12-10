// Point d'entrée : charge les styles globaux et affiche l'app dans la page.

// Styles globaux chargés AVANT les composants : à force égale, le style propre d'un composant
// (ex. la couleur d'un .text-button) doit l'emporter sur la classe commune
import './styles/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startAppearance } from './lib/appearance'
import { protectStoredData } from './lib/history'

// Thème et taille du texte choisis dans les Réglages (déjà posés par index.html, ici on suit
// en plus le téléphone s'il change de mode pendant que l'app est ouverte)
startAppearance()

// Historique protégé contre un effacement automatique du navigateur (sans attendre la réponse)
void protectStoredData()

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Élément #root introuvable dans index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
