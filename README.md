# Code Training

Web app pour s'entraîner à l'examen du code de la route (permis B, France) avec des examens blancs corrigés : les 80 séries du cahier « Code Training », un examen aléatoire, un entraînement par thème et la révision des erreurs. Pensée d'abord pour le téléphone, installable et utilisable hors ligne.

## État
- ✅ Contenu extrait du cahier : 500 questions uniques, 80 séries, 30 images de panneaux (`src/data/`, `public/images/panneaux/`).
- 🚧 Application : socle en place (accueil, liste des séries, navigation, style provisoire) ; prototype de la Série 01 en M0.4.

Avancement détaillé : [Docs/MILESTONES.md](Docs/MILESTONES.md).

## Documentation
| Document | Contenu |
|---|---|
| [Docs/FONCTIONNALITES.md](Docs/FONCTIONNALITES.md) | Tout ce que l'app doit faire, avec priorités |
| [Docs/MILESTONES.md](Docs/MILESTONES.md) | Plan de développement en étapes et sous-étapes |
| [Docs/ARCHITECTURE.md](Docs/ARCHITECTURE.md) | Choix techniques, organisation des fichiers, modèle de données |
| [Docs/DESIGN.md](Docs/DESIGN.md) | Intention visuelle, couleurs, typographie, composants |
| [Docs/CONTENU.md](Docs/CONTENU.md) | Questions, séries, thèmes : organisation et corrections |
| [Docs/CREDITS.md](Docs/CREDITS.md) | Source et licence de chaque image |
| [Docs/KNOWLEDGES.md](Docs/KNOWLEDGES.md) | Problèmes rencontrés et leurs solutions |

## Régénérer le contenu depuis le PDF
Prérequis : macOS (Swift et PDFKit sont fournis avec le système) et Node.js 24.

Depuis le dossier `App/` :
```sh
# 1. Lire le texte du PDF, ligne par ligne, dans l'ordre visuel
swift tools/extract_pdf.swift ../Ressources/Code_Training_80_examens_corriges.pdf tools/out/pages.txt
# 2. Construire les questions, les séries et le rapport
node tools/parse.mjs
# 3. Découper les dessins de panneaux
swift tools/crop_signs.swift ../Ressources/Code_Training_80_examens_corriges.pdf src/data/questions.json public/images/panneaux
# 4. Relier les images aux questions
node tools/parse.mjs
```
Résultat attendu dans `tools/out/rapport.md` : 80 séries, 3 200 questions lues, 500 uniques, 0 anomalie.
S'il y a la moindre anomalie, `parse.mjs` s'arrête en erreur **sans modifier** `src/data/` : lire le rapport, corriger, relancer.

## Lancer l'application
Prérequis : Node.js 24. Depuis le dossier `App/` :
```sh
npm install      # une seule fois : installe les bibliothèques
npm run dev      # lance l'app ; le terminal affiche deux adresses
```
- **Sur l'ordinateur** : ouvrir l'adresse `Local` (http://localhost:5173/).
- **Sur le téléphone** : le connecter au même Wi-Fi, puis ouvrir l'adresse `Network` (ex. http://192.168.1.119:5173/).

Autres commandes : `npm run build` (version à mettre en ligne, dossier `dist/`, avec le mode hors ligne), `npm run preview` (ouvre cette version construite sur l'ordinateur, http://localhost:4173/code-training/ : c'est là que le mode hors ligne s'essaie, il n'est pas actif avec `npm run dev`), `npm run lint` (contrôle du code), `npm run format` (mise en forme), `npm run check` (contrôles automatiques : logique d'examen et 80 séries comparées au PDF ; à relancer après chaque modification).

Icônes de l'app installée : dessins dans `tools/icons/*.svg` ; après une modification, refaire les images avec `swift tools/make_icons.swift` (macOS, depuis `App/`), qui écrit `public/icons/`.

Le mode hors ligne ne s'active que sur une adresse sécurisée (https) ou sur l'ordinateur (`localhost`) : pas sur l'adresse Wi-Fi `Network` en http. L'essai en mode avion sur téléphone se fera donc une fois l'app en ligne (M6.1).

## Mise en ligne
L'app est publiée sur **GitHub Pages** : **https://gerarbolo.github.io/code-training/** (code : https://github.com/gerarbolo/code-training).
- C'est automatique : à chaque envoi du code sur la branche `main` du dépôt GitHub, GitHub reconstruit l'app et la republie (fichier `.github/workflows/deploy.yml`, suivi dans l'onglet **Actions** du dépôt ; quelques minutes).
- Réglage à faire une fois dans le dépôt : **Settings → Pages → Source : GitHub Actions**.
- Pour relancer sans changer le code : onglet **Actions**, « Mise en ligne », **Run workflow**.
- Le nom du dépôt fait partie de l'adresse : s'il change, changer aussi `PUBLISHED_BASE` dans `vite.config.ts`.
- Ne sont pas publiés : `tools/out/` (texte du PDF), le PDF lui-même (hors du dossier `App/`), `node_modules/`, `dist/`.
