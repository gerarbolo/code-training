// Configuration de Vite, l'outil qui lance l'app en local et prépare la version en ligne.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Dossier où l'app est publiée sur GitHub Pages (M6.1, choix de l'utilisateur du 2026-12-10) :
// https://<compte>.github.io/code-training/. Doit être le nom exact du dépôt GitHub.
// En développement (npm run dev), l'app reste à la racine : http://localhost:5173/
// La prévisualisation (npm run preview) sert la version construite : elle doit utiliser
// le même dossier qu'en ligne, sinon page blanche (K-017).
const PUBLISHED_BASE = '/code-training/'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PUBLISHED_BASE : '/',
  plugins: [
    react(),
    // App installable et utilisable hors ligne (F-037, F-038, M5.2). Le plugin écrit la fiche
    // d'identité de l'app (manifest) et un « service worker » : un petit programme que le
    // navigateur garde et qui sert les fichiers de l'app depuis le téléphone, même sans réseau.
    // Seulement dans la version construite (npm run build) : en développement, rien ne change.
    VitePWA({
      // Choix de l'utilisateur (2026-12-10) : une nouvelle version se télécharge en silence et
      // ne s'applique qu'une fois l'app fermée puis rouverte (« prompt » sans bandeau : le
      // nouveau service worker attend). Jamais de rechargement pendant un examen.
      registerType: 'prompt',
      manifest: {
        name: 'Code Training',
        short_name: 'Code Training',
        description: 'Examens blancs du code de la route, corrigés et expliqués.',
        lang: 'fr',
        // Adresses relatives au manifest : valables dans le dossier /code-training/ comme à la racine
        start_url: '.',
        display: 'standalone',
        // Sable : couleur du fond de l'app, montrée pendant son ouverture
        background_color: '#f1e5d1',
        theme_color: '#f1e5d1',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      // Les icônes du manifest sont déjà prises par la liste de fichiers ci-dessous
      includeManifestIcons: false,
      workbox: {
        // Tout ce qu'il faut pour un examen en mode avion : code (questions comprises), styles,
        // polices (woff2 : lu par tous les navigateurs qui installent une app), panneaux,
        // schémas et icônes. Par défaut, seuls js, css et html seraient gardés.
        globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
      },
    }),
  ],
  server: {
    // Rend l'app accessible aux autres appareils du même Wi-Fi (test sur téléphone)
    host: true,
  },
  build: {
    // L'app embarque les 500 questions (≈ 500 Ko de texte) pour fonctionner hors ligne.
    // Compressé pour le transfert, le tout pèse ≈ 140 Ko : on relève donc le seuil
    // d'alerte de Vite (500 Ko par défaut) au lieu de découper le code.
    chunkSizeWarningLimit: 900,
  },
}))
