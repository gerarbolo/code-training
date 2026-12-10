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

## Sources officielles des corrections (M4.3)
Le cahier liste 9 sources (p. 6) sans dire quelle question s'appuie sur laquelle. Dans l'app, une question est reliée à une source seulement quand son sujet correspond clairement à la page source (choix de l'utilisateur du 2026-12-10, « liens ciblés »). Le sujet est cherché dans l'énoncé et les bonnes réponses, par les règles de `src/lib/questionSources.ts` ; les autres questions renvoient à l'écran « Sources et limites ». Pages sources lues le 2026-12-10 :
- **Service Public** (vitesse, contrôle technique, ceinture et siège auto, équipements) et **Croix-Rouge** : lues en entier.
- **Inter-files** : page arrivée vide à la lecture automatique ; sujet confirmé par son titre, règle (50 km/h, 30 km/h si une file est arrêtée) confirmée par d'autres sources.
- **Art. R412-12** : Légifrance refuse la lecture automatique ; contenu (distance de sécurité d'au moins deux secondes) confirmé par d'autres sources.
- **Arrêté du 18 juillet 2019, art. 5** : non vérifié (Légifrance refuse la lecture automatique, aucune autre source trouvée) ; aucune question reliée.
- **Module officiel** : un quiz, sans règle écrite ; aucune question reliée.

| Source | Questions | Identifiants |
|---|---|---|
| Sécurité routière • module officiel | 0 | — (aucune question reliée) |
| Service Public • vitesse au volant | 32 | Q0005, Q0070, Q0107, Q0110, Q0131, Q0133, Q0173, Q0179, Q0215, Q0222, Q0258, Q0289, Q0313, Q0321, Q0334, Q0338, Q0345, Q0357, Q0376, Q0384, Q0391, Q0394, Q0400, Q0405, Q0409, Q0415, Q0422, Q0430, Q0433, Q0437, Q0442, Q0447 |
| Sécurité routière • circulation inter-files | 15 | Q0010, Q0034, Q0040, Q0068, Q0073, Q0081, Q0092, Q0180, Q0206, Q0249, Q0297, Q0319, Q0329, Q0346, Q0364 |
| Service Public • contrôle technique M1 | 75 | Q0015, Q0038, Q0039, Q0050, Q0054, Q0075, Q0086, Q0109, Q0139, Q0149, Q0155, Q0159, Q0163, Q0181, Q0198, Q0218, Q0223, Q0233, Q0245, Q0246, Q0265, Q0266, Q0280, Q0298, Q0306, Q0325, Q0326, Q0333, Q0349, Q0360, Q0363, Q0374, Q0383, Q0390, Q0395, Q0401, Q0402, Q0403, Q0410, Q0411, Q0418, Q0420, Q0426, Q0429, Q0431, Q0434, Q0436, Q0439, Q0444, Q0445, Q0446, Q0448, Q0453, Q0454, Q0455, Q0457, Q0459, Q0461, Q0464, Q0465, Q0468, Q0469, Q0471, Q0474, Q0477, Q0478, Q0479, Q0481, Q0484, Q0486, Q0488, Q0489, Q0492, Q0494, Q0497 |
| Service Public • ceinture et siège auto | 29 | Q0019, Q0044, Q0056, Q0060, Q0072, Q0077, Q0087, Q0101, Q0126, Q0162, Q0165, Q0167, Q0170, Q0202, Q0219, Q0224, Q0243, Q0272, Q0293, Q0315, Q0330, Q0358, Q0375, Q0386, Q0397, Q0408, Q0412, Q0421, Q0425 |
| Service Public • équipements obligatoires | 3 | Q0017, Q0201, Q0205 |
| Légifrance • Code de la route, art. R412-12 | 39 | Q0008, Q0057, Q0061, Q0084, Q0123, Q0129, Q0174, Q0236, Q0248, Q0302, Q0311, Q0343, Q0355, Q0362, Q0382, Q0389, Q0392, Q0396, Q0404, Q0413, Q0417, Q0428, Q0432, Q0438, Q0441, Q0449, Q0451, Q0456, Q0460, Q0466, Q0467, Q0473, Q0475, Q0480, Q0483, Q0487, Q0491, Q0495, Q0498 |
| Légifrance • arrêté du 18 juillet 2019, art. 5 | 0 | — (aucune question reliée) |
| Croix-Rouge française • arrêt cardiaque | 13 | Q0018, Q0066, Q0108, Q0122, Q0156, Q0197, Q0211, Q0234, Q0254, Q0255, Q0262, Q0276, Q0299 |

Écartées volontairement : Q0071 et Q0161 (la victime respire : pas un arrêt cardiaque), Q0049 (respiration incertaine), Q0088 (posture du passager, pas l'airbag passager), les calculs de distance en 1 seconde (Repères du cahier) et les questions « adapter sa vitesse ». Une modification des règles change ces nombres : `npm run check` le signale, mettre alors ce tableau à jour.

## Images
- 30 questions portent sur un panneau (« Quelle est la signification de ce panneau ? »…). Leur dessin est découpé du PDF par `tools/crop_signs.swift` à partir de l'emplacement noté dans `pdf` (page, haut, bas).
- Lexique des panneaux (M4.2) : chaque panneau y est rangé dans sa famille officielle (danger, intersection et priorité, interdiction, obligation, fin d'interdiction, indication), d'après l'Instruction interministérielle sur la signalisation routière (IISR), car le cahier ne la donne pas. Un nouveau panneau doit recevoir sa famille dans `src/lib/signLexicon.ts` (`FAMILY_OF_SIGN`), sinon `npm run check` échoue.
- Schémas (M4.5) : 9 questions de situation ont un schéma fait pour l'app (`public/images/schemas/`, liste dans `src/lib/illustrations.ts`), sans passer par `questions.json`. Le schéma montre la scène de l'énoncé, jamais la réponse.
- Toute nouvelle image (photo, schéma) est créditée dans `Docs/CREDITS.md`.
