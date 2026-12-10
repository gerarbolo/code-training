# Contenu — questions, séries et thèmes

Dernière mise à jour : 2026-12-10

Ce document explique d'où vient le contenu de l'app, comment il est organisé et comment le corriger.

## Source
Tout le contenu vient du cahier de l'auteur : `Ressources/Code_Training_80_examens_corriges.pdf` (édition décembre 2026, 646 pages).
- 80 séries de 40 questions = 3 200 questions, composées à partir d'une banque de **500 questions uniques**.
- Chaque question propose 4 réponses (A à D) ; une ou plusieurs sont justes.
- Barème : 1 point seulement si toutes les bonnes réponses sont cochées et aucune mauvaise. Réussite à 35/40.
- Le cahier n'est pas une banque officielle ; les règles sensibles ont été vérifiées le 8 décembre 2026 (voir `src/data/sources.json`).

## Fichiers produits
| Fichier | Contenu |
|---|---|
| `src/data/questions.json` | Les 500 questions : énoncé, réponses, bonnes réponses, explication, thème, image |
| `src/data/series.json` | Les 80 séries : pour chaque position, l'identifiant de la question et l'ordre d'affichage des réponses |
| `src/data/reperes.json` | Les 6 fiches « Repères essentiels » (page 3 du cahier) |
| `src/data/conseils.json` | Le mode d'emploi en 5 points (page 2) |
| `src/data/sources.json` | Les 9 sources officielles et la note « Sources et limites » (page 6) |
| `public/images/panneaux/Qxxxx.png` | Les 30 dessins de panneaux, découpés du PDF |
| `tools/out/rapport.md` | Le rapport de la dernière extraction (chiffres, anomalies, répartition) |

Le format détaillé est décrit dans ARCHITECTURE.md (« Modèle de données du contenu »).

### Une même question, plusieurs séries
Une question de la banque peut apparaître dans 2 à 12 séries, avec ses réponses dans un ordre différent. Par exemple, « 112 » peut être en B dans une série et en D dans une autre. `series.json` garde cet ordre pour que chaque série s'affiche exactement comme dans le cahier ; la progression de l'utilisateur, elle, est suivie par question de la banque.

## Identifiants
- Questions : `Q0001` à `Q0500`, dans l'ordre de première apparition dans le cahier.
- Séries : `S01` à `S80`.
- **Règle importante** : une fois l'app publique, un identifiant ne doit plus jamais changer de question, car la progression des utilisateurs y fait référence. Avant de modifier le PDF et de relancer l'extraction, vérifier que les identifiants restent les mêmes (comparer l'ancien et le nouveau `questions.json`).

## Les 10 thèmes
Le cahier annonce les 10 thèmes de l'épreuve théorique générale, à raison de 4 questions par série, mais n'écrit pas le thème de chaque question. Le classement est donc déduit (`tools/themes.mjs`) : des mots-clés, puis des corrections manuelles commentées. Voir KNOWLEDGES K-003 pour ses limites.

| Code | Identifiant | Thème | Questions | Exemples |
|---|---|---|---|---|
| C | `circulation` | Circulation routière | 53 | panneaux, feux, priorités, dépassement, stationnement |
| D | `conducteur` | Le conducteur | 46 | alcool, médicaments, fatigue, distraction, perception (pluie, éblouissement, virages) |
| R | `route` | La route | 113 | distances parcourues, vitesse par brouillard et par précipitations, distance d'arrêt |
| U | `usagers` | Les autres usagers | 40 | piétons, cyclistes, motos et inter-files, véhicules prioritaires |
| N | `notions` | Notions diverses | 83 | contrôle technique, assurance, permis et ETG, équipements de montagne |
| P | `secours` | Premiers secours | 30 | protéger, alerter (15, 18, 112), réanimation, défibrillateur |
| Q | `vehicule` | Prendre et quitter son véhicule | 27 | installation, marche arrière, portière, immobilisation, triangle |
| M | `mecanique` | Mécanique et équipements | 38 | voyants, pneus, ABS, ESP, aides à la conduite, visibilité |
| S | `securite` | Sécurité du passager et du véhicule | 43 | ceinture, enfants, airbag, chargement, appuie-tête |
| E | `environnement` | Environnement | 27 | écoconduite, déplacements actifs, consommation, pression des pneus |

Pour changer le thème d'une question : ajouter une ligne dans `OVERRIDES` de `tools/themes.mjs` (avec un commentaire), puis relancer `node tools/parse.mjs`.

## Corriger ou ajouter une question
Les fichiers de `src/data/` sont **régénérés** à chaque extraction : une modification faite à la main serait perdue.
1. Corriger le texte dans le document source du cahier, puis réexporter le PDF.
2. Relancer la chaîne d'extraction (commandes dans README.md).
3. Lire `tools/out/rapport.md` : 0 anomalie attendue, 500 questions uniques (ou le nouveau nombre).
4. Vérifier que les identifiants existants n'ont pas changé (voir « Identifiants »).

Plus tard, un back-office (F-032) permettra de corriger sans repasser par le PDF.

## Règles de rédaction
- Typographie : `tools/parse.mjs` met une espace insécable avant « ? ! : ; » et dans les guillemets (K-012) ; `npm run check` le vérifie.
Reprises du mode d'emploi du cahier :
- Ne pas confondre une obligation légale, une autorisation et un conseil de prudence.
- Une limitation est un plafond, pas une vitesse à atteindre.
- Chaque explication donne la règle, pas seulement la lettre ; elle rappelle les limites (« Cette distance n'est pas la distance totale d'arrêt »).
- Une question « panneau » doit avoir son image ; le texte alternatif ne doit pas révéler la réponse.
- Une réponse ne doit jamais renvoyer à une autre (« A et B », « toutes les réponses ci-dessus ») : l'examen aléatoire (F-002) mélange l'ordre des réponses. Vérifié le 2026-12-09 : aucune des 500 questions n'en contient.
- Chaque thème doit garder au moins 4 questions : l'examen aléatoire en tire 4 par thème (aujourd'hui, 27 au minimum).

## Sources officielles (M4.3)
Le cahier liste 9 sources (p. 6) sans dire quelle question s'appuie sur laquelle. L'écran « Sources et limites » les présente telles quelles, avec la note du cahier.

En M4.3, 206 questions avaient été reliées à l'une de ces sources d'après leur sujet (« liens ciblés »), avec une ligne « Pour en savoir plus » sous l'explication. Cette ligne a été retirée le 2026-12-10 à la demande de l'utilisateur, avec ses règles (`src/lib/questionSources.ts`) et son contrôle (`tools/check-sources.mjs`). La liste des questions reliées reste dans l'historique git (commit précédant le retrait), si elle devait un jour resservir.

## Images
- 30 questions portent sur un panneau (« Quelle est la signification de ce panneau ? »…). Leur dessin est découpé du PDF par `tools/crop_signs.swift` à partir de l'emplacement noté dans `pdf` (page, haut, bas).
- Lexique des panneaux (M4.2) : chaque panneau y est rangé dans sa famille officielle (danger, intersection et priorité, interdiction, obligation, fin d'interdiction, indication), d'après l'Instruction interministérielle sur la signalisation routière (IISR), car le cahier ne la donne pas. Un nouveau panneau doit recevoir sa famille dans `src/lib/signLexicon.ts` (`FAMILY_OF_SIGN`), sinon `npm run check` échoue.
- Schémas (M4.5) : 9 questions de situation ont un schéma fait pour l'app (`public/images/schemas/`, liste dans `src/lib/illustrations.ts`), sans passer par `questions.json`. Le schéma montre la scène de l'énoncé, jamais la réponse.
- Toute nouvelle image (photo, schéma) est créditée dans `Docs/CREDITS.md`.
