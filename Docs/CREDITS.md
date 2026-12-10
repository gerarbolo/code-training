# Crédits des images

Dernière mise à jour : 2026-12-10

Chaque image utilisée dans l'app a une ligne ici : où elle se trouve, d'où elle vient, qui l'a faite et sous quelle licence. Pour une app publique, c'est indispensable : certaines licences libres (Creative Commons BY, BY-SA) exigent de citer l'auteur.

## Règles
- Avant d'ajouter une image : vérifier que sa licence autorise un usage public (et commercial, le modèle économique n'étant pas décidé).
- Sources privilégiées : contenu de l'auteur, schémas faits pour l'app, Wikimedia Commons (domaine public ou CC), Unsplash, Pexels.
- Si la licence demande une attribution, l'afficher aussi dans l'app : partie « Crédits des images » de l'écran Sources et limites (F-035, `texts.sources.credit…`).
- `npm run check` refuse un fichier d'image qui n'est pas prévu par l'app (dossier `public/images/` : seulement `panneaux/` et `schemas/`) : ajouter l'image ici et dans l'app en même temps.

## Images
| Fichier(s) | Contenu | Source | Auteur | Licence |
|---|---|---|---|---|
| `public/images/panneaux/*.png` (30 fichiers) | Dessins des panneaux de signalisation des questions « panneau » | Découpés du cahier « Code Training — 80 examens blancs corrigés » (PDF) | Auteur de Code Training | Contenu propre à l'auteur, aucune attribution externe |
| `public/images/schemas/*.svg` (9 fichiers : Q0004, Q0176, Q0217, Q0328, Q0252, Q0085, Q0271, Q0204, Q0344) | Schémas des questions de situation : 3 voyants du tableau de bord, ligne mixte, ligne continue et cycliste, feu rouge et flèche orange, passage à niveau, giratoire, intersection | Dessinés pour l'app (SVG écrit à la main, 2026-12-10) ; voyants d'après les symboles usuels, passage à niveau d'après l'IISR 2e partie, art. 34-1 | Code Training (app) | Contenu propre au projet, aucune attribution externe |
| `public/icons/` (icon.svg, icon-192.png, icon-512.png, maskable-512.png, apple-touch-icon.png), dessins dans `tools/icons/` | Icône de l'app (écran d'accueil, onglet) : panneau bleu nuit à liseré blanc avec « CT » en lettres dessinées | Dessinée pour l'app (SVG écrit à la main, 2026-12-10, choix de l'utilisateur) ; PNG produits par `tools/make_icons.swift` | Code Training (app) | Contenu propre au projet, aucune attribution externe |
