# Audit de code n°02

- **Date** : 2026-12-09
- **Milestone** : M2 — Entraînement (voir Docs/MILESTONES.md) : M2.1 entraînement par thème, M2.2 révision des erreurs, M2.3 répétition espacée, M2.4 test de niveau
- **Périmètre** : `src/` (application), `tools/check*.mjs` (contrôles automatiques), suivi des points `tools/` restés ouverts depuis l'audit n°01. Exclus : `node_modules/`, `dist/`, `src/data/*.json` (générés ; leur conformité au PDF est vérifiée par `npm run check`), `tools/out/`.
- **Audit précédent** : [AUDIT_01.md](AUDIT_01.md) (fin de M0)

> Rapport en lecture seule : aucun fichier de code n'a été modifié pendant cet audit.

## Synthèse

| Catégorie | 🔴 Critique | 🟠 Important | 🟡 Mineur |
|---|---|---|---|
| Bugs | 0 | 1 | 0 |
| Code mort | 0 | 0 | 0 |
| Code dupliqué | 0 | 0 | 4 |
| Commentaires | 0 | 0 | 1 |
| Clarté | 0 | 0 | 3 |
| Taille | 0 | 0 | 2 |
| Factorisation | 0 | 0 | 2 |
| **Total** | **0** | **1** | **12** |

**État général** : M2 a ajouté beaucoup de code (2 677 → 7 774 lignes, contrôles compris), et il reste sain. La logique nouvelle est bien rangée dans `src/lib/` sous forme de fonctions pures, toutes couvertes par `npm run check` (57 contrôles) : calendrier de répétition espacée, liste des erreurs, tirages, score par thème. Il n'y a ni code mort, ni texte d'interface inutilisé, et le bug K-007 n'a pas reparu. **Une seule priorité** : une séance d'entraînement en pause peut être remplacée sans avertissement si l'on ouvre un autre sujet autrement que par les boutons de l'app (geste retour, adresse tapée). Le reste est du rangement : petits doublons apparus en recopiant l'examen pour l'entraînement, et commentaires qui parlent encore de « la révision des erreurs » seule alors qu'il existe maintenant trois autres sujets.

## Mesures

Mesures faites avec `measure.py` et `duplicates.py`, puis vérifiées à la lecture. `npm run build`, `npm run lint` (0 avertissement) et `npm run check` (« Tous les contrôles sont bons », 57 contrôles) passent.

| Indicateur | Valeur | Audit précédent |
|---|---|---|
| Fichiers source | 131 (TS, TSX, CSS, MJS, Swift) | 45 |
| Lignes de code | 7 774 | 2 677 |
| Fichiers > 1000 lignes | 0 | 0 |
| Fonctions > 50 lignes | 11 réelles, dont 7 écrans couverts par l'exception des 200 lignes (voir TAI-02) | 5 |
| Fonctions > 100 lignes | 0 (le script en signale une dans `texts.ts` : fausse alerte, c'est l'objet `texts`, pas une fonction) | 0 |
| Blocs dupliqués | 13 (dont 8 en CSS) | 0 |

### Fichiers les plus longs
| Fichier | Lignes (hors lignes vides) | Taux de commentaires |
|---|---|---|
| `tools/parse.mjs` | 302 | 17,9 % |
| `src/texts.ts` | 302 (381 au total) | 17,5 % |
| `tools/check-training.mjs` | 222 | 9,0 % |
| `tools/check-exam.mjs` | 175 | 9,1 % |
| `src/lib/examSession.ts` | 150 | 29,3 % |
| `tools/check.mjs` | 150 | 18,0 % |
| `src/styles/global.css` | 121 | 21,5 % |
| `src/components/TrainingQuestionScreen.tsx` | 100 | 7,0 % |
| `src/components/TrainingSession.tsx` | 99 (116 au total) | 8,1 % |

Les taux élevés de `lib/spacedReview.ts` (43 %), `lib/trainingTopic.ts` (52 %) et `lib/trainingDraw.ts` (60 %) sont justifiés : ce sont de petits fichiers qui expliquent des règles choisies par l'utilisateur (délais de rappel, réussite avant la date qui ne compte pas, questions jamais vues d'abord), sans paraphraser le code. Les taux « faibles » concernent des fichiers CSS ou du balisage, qui se lisent seuls.

### Contrôles de cohérence des données (`src/data/`)
`npm run check` compare toujours les 80 séries au PDF : 3 200 questions affichées (énoncé, ordre des réponses, bonnes réponses) et 80 conseils de fin de série conformes. Aucune régénération n'a eu lieu pendant M2.

## Suivi de l'audit précédent

| Constat AUDIT_01 | État | Commentaire |
|---|---|---|
| BUG-01 (examen perdu par le geste retour) | ✅ Corrigé | Reprise d'examen en M1.2 (KNOWLEDGES K-006) |
| BUG-02, BUG-03 | ✅ Corrigés | Lot 1 ; `parse.mjs` termine bien en erreur s'il y a des anomalies |
| MORT-01 à MORT-04 | ✅ Corrigés | Lot 2 ; vérifié : `tagline`, `occurrences`, `--color-line`, `--color-panel-accent` n'existent plus |
| DUP-01, DUP-03 | ✅ Corrigés | Lot 3 ; commentaires croisés des thèmes et `formatSeriesNumber` présents |
| DUP-02 | ✅ Corrigé en partie | `IconButton` créé. L'en-tête « CODE TRAINING » hors Layout devait attendre un second écran : il existe maintenant (bilan d'entraînement), voir DUP-04 |
| COM-01 à COM-03, CLA-04 | ✅ Corrigés | Lot 5 (partie `src/`) |
| TAI-02, FAC-01, FAC-02 | ✅ Corrigés | Lot 4 ; `ExamTopBar`, `ScoreBar`, `CorrectionFilters`, `useFocusOnChange`, `correctExam` en place |
| TAI-01, CLA-01, CLA-02, CLA-03, CLA-05 (outils `tools/`) | ⏳ Toujours ouverts | Prévus « à la prochaine modification de l'extraction », qui n'a pas eu lieu en M2. Rien à changer au plan |

Aucun constat de l'audit n°01 n'est revenu.

## Constats

### 1. Bugs

#### BUG-01 🟠 Une séance en pause est remplacée sans avertissement si l'on arrive sur un autre sujet par le geste retour ou par l'adresse — avéré (lu dans le code, pas rejoué dans le navigateur)
- **Où** : `src/components/TrainingLauncher.tsx:31-35` et `:55-67`, `src/lib/useTrainingSession.ts:34-40` ; la seule protection est dans `src/components/TrainingLink.tsx:18-26`
- **Problème** : on ne peut garder qu'une séance à la fois. Les boutons de l'app (`TrainingLink`) demandent bien « Une séance est en cours (…). Continuer ? ». Mais quand on arrive sur `/entrainement/<autre sujet>` sans passer par ces boutons, `TrainingLauncher` ne trouve pas de séance *pour ce sujet* et en tire une nouvelle ; celle-ci s'enregistre aussitôt à la place de l'ancienne, sans question. Scénario : finir une séance « La route », revenir aux Thèmes, commencer « Premiers secours », la mettre en pause, Quitter, puis faire deux fois « retour » sur le téléphone. On rouvre « La route » : une nouvelle séance démarre, et « Premiers secours » est perdue. L'examen, lui, est protégé : l'écran « Prêt ? » demande confirmation (`src/pages/ExamPage.tsx:62-68`).
- **Recommandation** : traiter le cas dans `TrainingLauncher`. Si une séance d'un autre sujet est enregistrée, afficher un court écran de choix avant de tirer les questions : « Une séance est en cours (Premiers secours) », avec « Reprendre cette séance » (lien vers son sujet) et « Commencer celle-ci quand même ». Les textes vont dans `texts.ts` ; on peut réutiliser `MessageScreen` (voir FAC-01). Ajouter un contrôle n'est pas possible ici (c'est de l'affichage) : vérifier par le scénario ci-dessus dans le navigateur.

### 2. Code mort

Rien à signaler. Tous les textes de `texts.ts` sont utilisés (relevé fait par un script), et chaque export nouveau de `src/lib/` sert à l'app ou aux contrôles. Seule exception : `REVIEW_INTERVALS_DAYS` est exporté sans être utilisé ailleurs ; il le sera si DUP-03 est appliqué.

### 3. Code dupliqué

#### DUP-01 🟡 La règle « cocher / décocher une réponse » est écrite deux fois
- **Où** : `src/lib/examSession.ts:152-162` et `src/lib/trainingSession.ts:82-92` (fonction `toggleLetter`, identique)
- **Problème** : c'est une règle du métier : plusieurs réponses possibles, lettres rangées de A à D pour la correction. Si on la modifie pour l'examen sans penser à l'entraînement, les deux modes ne se comporteront plus pareil.
- **Recommandation** : une seule fonction pure, par exemple `toggleLetter(letters, letter)` dans `lib/scoring.ts` (là où vivent déjà les réponses et le barème), qui renvoie la nouvelle liste de lettres. Les deux reducers l'appellent. Les contrôles existants (`check-exam.mjs`, `check-training.mjs`) couvrent déjà le comportement.

#### DUP-02 🟡 Listes de réponses recopiées entre l'examen, l'entraînement et la correction
- **Où** :
  - cases à cocher : `src/components/QuestionScreen.tsx:58-69` et `src/components/TrainingQuestionScreen.tsx:85-96` ;
  - réponses corrigées : `src/components/CorrectionCard.tsx:47-56` et `src/components/TrainingQuestionScreen.tsx:69-78`.
- **Problème** : une retouche (texte lu par le lecteur d'écran, style d'une réponse) devra être faite deux fois.
- **Recommandation** : deux petits composants, `AnswerOptionList` (le `<fieldset>` des cases à cocher) et `CorrectionOptionList` (la liste `<ul>` des réponses corrigées), utilisés aux trois endroits.

#### DUP-03 🟡 Des nombres de l'app sont écrits en toutes lettres dans les textes
- **Où** : `src/texts.ts:73` (« 20 questions », alors que `TRAINING_SIZE` existe), `:134` (« 1, 3, 7, 15 puis 30 jours », alors que `REVIEW_INTERVALS_DAYS` existe), `:150` (« 10 thèmes »)
- **Problème** : c'est le même piège que DUP-03 de l'audit n°01, corrigé à l'époque pour le seuil de 35. Si l'on change la taille d'une séance ou les délais de rappel, l'app affichera une information fausse.
- **Recommandation** : comme pour `home.intro(passMark)`, passer ces valeurs en paramètre des textes concernés (`intro(size)`, `emptyDetails(intervals)`, `kicker(themeCount)`).

#### DUP-04 🟡 Petits blocs CSS et de lecture répétés
- **Où** :
  - en-tête « CODE TRAINING » des écrans hors Layout : `TrainingResultScreen.module.css:11-20` et `ResultScreen.module.css:11-24` (le point mis en attente par DUP-02 de l'audit n°01 : le second écran existe maintenant) ;
  - grand score : `TrainingResultScreen.module.css:31-39` et `ResultScreen.module.css:30-38` ;
  - en-tête de question : `TrainingHeading.module.css:3-12` et `QuestionHeading.module.css:1-10` ;
  - petit titre de liste : `LevelTestSummary.module.css:5-13` et `HistoryPage.module.css:6-17` ;
  - début de relecture d'un enregistrement (`JSON.parse` protégé, puis « est-ce un objet ? ») : `src/lib/savedTraining.ts:44-51` et `src/lib/savedExam.ts:52-59`.
- **Problème** : chaque bloc est court, mais une retouche de style devra être faite à deux endroits.
- **Recommandation** :
  - un composant `ScreenHeader` pour l'en-tête des écrans plein écran (bilan, résultat) ;
  - une classe commune dans `global.css` pour les petits titres en capitales (`.section-title`), puisqu'il y en a maintenant plusieurs (relevé K-008) ;
  - `parseJsonObject(text)` dans `lib/savedChecks.ts`, qui renvoie l'objet ou null ;
  - les deux autres paires peuvent rester telles quelles : elles évolueront chacune de leur côté.

### 4. Commentaires

#### COM-01 🟡 Commentaires restés à l'époque où il n'y avait que « thème » et « erreurs »
- **Où** :
  - `src/lib/savedTraining.ts:3` et `:19` (« un thème ou la révision des erreurs ») ;
  - `src/lib/useTrainingSession.ts:1` et `:50` (« null pour la révision des erreurs ») ;
  - `src/lib/trainingSession.ts:1` (« séance d'entraînement par thème ») ;
  - `src/lib/attempt.ts:17`, `:24`, `:26` (exemples d'`examId` sans « erreurs », « a-revoir », « test-niveau ») ;
  - `src/components/CurrentTrainingCard.tsx:1-2` (et ligne de plus de 100 caractères) ;
  - `src/components/TrainingHeading.tsx:1-4`, `:13` et `src/components/ThemeNumber.tsx:3` (symbole « ! » seulement ; « ↻ » et « ? » existent aussi) ;
  - `src/components/TrainingResultScreen.tsx:1-2` (« sur 20 », « même thème », « revenir aux thèmes » : faux pour le test de niveau) ;
  - `src/lib/history.ts:1-3` et `src/lib/useAttempts.ts:1` (« examens » seulement ; les séances y sont aussi, et l'écran Thèmes l'utilise).
- **Problème** : ces commentaires ne sont pas faux au point de tromper sur le fonctionnement, mais ils décrivent un état dépassé. Relus dans quelques mois, ils laisseraient croire qu'il n'existe que deux sortes de séances.
- **Recommandation** : remplacer par une formulation générale qui renvoie à la liste des sujets, par exemple « un sujet d'entraînement (lib/trainingTopic.ts) ». La liste n'est alors écrite qu'à un seul endroit.

### 5. Clarté

#### CLA-01 🟡 « Pas de relance pour le test de niveau » est décidé à deux endroits
- **Où** : `src/components/trainingTopicDisplay.ts:39-44` (`getNewSessionLabel` renvoie null) et `src/components/TrainingSession.tsx:94-95` (nouveau test `topic === LEVEL_TEST_TOPIC`, puis `?? undefined`)
- **Problème** : il faut lire deux fichiers pour comprendre la règle, et la conversion `null` → `undefined` n'apporte rien.
- **Recommandation** : `getNewSessionLabel` renvoie `undefined` pour le test de niveau, et `TrainingSession` ne passe `onNewSession` que si un libellé existe. La règle n'est alors écrite qu'à un seul endroit.

#### CLA-02 🟡 La révision mélange deux fois la liste
- **Où** : `src/lib/trainingDraw.ts:47` (`shuffle`, puis encore `shuffle` dans `toShuffledItems`, ligne 52)
- **Problème** : le résultat est juste, mais le lecteur se demande pourquoi on mélange deux fois. Le premier mélange sert à choisir 20 questions au hasard ; le second à les mettre dans un ordre au hasard, ce qui est déjà le cas.
- **Recommandation** : ajouter une ligne de commentaire qui le dit, ou passer à `toShuffledItems` une option « déjà mélangé ». Attention : supprimer le second mélange changerait les tirages des contrôles avec graine (`checkMistakeDraw`) ; vérifier que le contrôle reste valable.

#### CLA-03 🟡 `trainingTopicDisplay.ts` est un fichier de règles dans le dossier des composants
- **Où** : `src/components/trainingTopicDisplay.ts`
- **Problème** : ce n'est pas un composant. Ce sont des fonctions qui choisissent des textes et des adresses selon le sujet. L'organisation du projet (CLAUDE.md, section 9) ne prévoit pas ce cas, et il n'est pas noté dans ARCHITECTURE.md.
- **Recommandation** : le garder là, car il dépend des textes et d'un type de composant (`TrainingIdentity`), et le placer dans `lib/` ferait dépendre la logique de l'affichage. Le noter dans ARCHITECTURE.md comme « aide d'affichage partagée par les écrans d'entraînement ». Aucune modification de code.

### 6. Taille des fichiers et fonctions

#### TAI-01 🟡 `texts.ts` dépasse la cible de 300 lignes (381) — à trancher
- **Où** : `src/texts.ts`
- **Problème** : CLAUDE.md demande à la fois « tous les textes dans un seul fichier » et « viser moins de 300 lignes par fichier ». Les deux règles se contredisent désormais : M2 a ajouté environ 100 lignes, et M3 et M4 en ajouteront autant. Ce n'est pas un défaut de lisibilité : le fichier est un dictionnaire bien rangé par écran, sans logique.
- **Options** :
  1. **(recommandé)** Écrire une exception dans CLAUDE.md, comme pour les écrans : `texts.ts` peut dépasser 300 lignes, avec un plafond de 1000, car c'est un dictionnaire, et un seul fichier facilite la traduction.
  2. Le découper en un dossier `src/texts/` (un fichier par partie : examen, entraînement, historique), avec un `index.ts` qui réunit tout dans le même `texts`. Les composants n'ont rien à changer, mais une traduction devra parcourir plusieurs fichiers.

#### TAI-02 🟡 `TrainingSession` : fonction de 89 lignes
- **Où** : `src/components/TrainingSession.tsx:28-116` ; pour mémoire, `src/components/ExamSession.tsx:22` (67 lignes, de M1), `src/lib/useExamSession.ts:30` (55 lignes, de M1) et `src/components/PauseSheet.tsx:20` (52 lignes, surtout du balisage)
- **Problème** : au-delà du seuil d'attention de 50 lignes. Le fichier (116 lignes) reste sous les 200 lignes autorisées pour un écran (décision de l'utilisateur du 2026-12-09), et il se lit bien. Les autres fonctions de plus de 50 lignes sont des écrans ou des pages couverts par cette exception. Un morceau mérite pourtant de sortir, pour une vraie raison : le calcul « juste / faux / pas encore corrigée » de chaque question (lignes 37-43) est de la logique, pas de l'affichage.
- **Recommandation** : sortir ce calcul en fonction pure `getCheckedResults(state, questions)` dans `lib/trainingSession.ts`, avec un contrôle dans `check-training.mjs`. Ne pas découper le reste du composant pour la seule longueur.

### 7. Factorisation et simplification

#### FAC-01 🟡 `MessageScreen` existe, mais deux pages écrivent encore le même écran à la main
- **Où** : `src/pages/ExamPage.tsx:37-46` (série inconnue) et `src/pages/AttemptPage.tsx:41-50` (examen introuvable) ; `src/components/MessageScreen.tsx:6` importe le style de `pages/ExamPage.module.css`
- **Problème** : trois copies du même écran. De plus, un composant réutilisable qui va chercher son style dans le fichier d'une page inverse le sens normal : changer la page pourrait casser le composant.
- **Recommandation** : donner à `MessageScreen` son propre `MessageScreen.module.css` (on y déplace `.unknown`), puis l'utiliser dans `ExamPage` et `AttemptPage`. Il servira aussi pour BUG-01.

#### FAC-02 🟡 Le style « bouton vert » est assemblé à la main autour de `TrainingLink`
- **Où** : `src/components/ReviewCard.tsx:9` et `:22`, `src/components/LevelTestCard.tsx:12` et `:32`, `src/components/LevelTestSummary.tsx:13` et `:30` (`${buttonStyles.button} ${buttonStyles.go}`, avec import de `ButtonLink.module.css`)
- **Problème** : trois composants connaissent le détail des classes du bouton. Si `ButtonLink` change sa façon de faire, ces trois boutons ne suivront pas. Deux autres emprunts de style sont tolérables et commentés (`CurrentTrainingCard` → `CurrentExamCard.module.css`, `TrainingQuestionScreen` → `QuestionScreen.module.css`).
- **Recommandation** : donner à `TrainingLink` un paramètre `variant` (`'go' | 'secondary'`) comme `ButtonLink`, qu'il traduit lui-même en classes ; la ligne de thème de l'écran Thèmes garde son `className`. Les trois composants n'importent plus le CSS du bouton.

## Plan de nettoyage

| Lot | Contenu | Constats | Effort | Risque | Quand |
|---|---|---|---|---|---|
| 1 | Correction de bug | BUG-01 (avec FAC-01, dont il a besoin) | S | Faible | Avant M3 |
| 2 | Suppression du code mort | — (rien à supprimer) | — | — | — |
| 3 | Factorisation des doublons | DUP-01, DUP-03, FAC-02, DUP-02, DUP-04 | M | Faible | Avant M3 (DUP-01 et DUP-03 surtout) ; DUP-02 et DUP-04 peuvent attendre |
| 4 | Découpage | TAI-02 ; TAI-01 selon la décision de l'utilisateur | S | Faible | Avant M3 |
| 5 | Clarté et commentaires | COM-01, CLA-01, CLA-02, CLA-03 | S | Très faible | Avant M3 |
| — | Outils `tools/` (audit n°01) | TAI-01, CLA-01, CLA-02, CLA-03, CLA-05 de l'audit n°01 | M | Moyen | À la prochaine modification de l'extraction (inchangé) |

### Lot 1 — Correction de bug
- **Étapes** :
  - FAC-01 : `MessageScreen` avec son propre CSS, utilisé par `ExamPage` et `AttemptPage` ;
  - BUG-01 : dans `TrainingLauncher`, écran de choix quand une séance d'un autre sujet est enregistrée (textes dans `texts.ts`).
- **Fichiers touchés** : `src/components/TrainingLauncher.tsx`, `src/components/MessageScreen.tsx` (+ nouveau `MessageScreen.module.css`), `src/pages/ExamPage.tsx`, `src/pages/AttemptPage.tsx`, `src/pages/ExamPage.module.css`, `src/texts.ts`.
- **Vérification après coup** :
  - rejouer le scénario de BUG-01 dans le navigateur (séance en pause, puis retour arrière vers un autre sujet) : l'écran de choix doit apparaître, et « Reprendre » doit ramener la séance intacte ;
  - rejouer K-007 (test de niveau → « M'entraîner sur ce thème ») : une seule ligne dans l'historique ;
  - `/examen/S99` et `/historique/inexistant` : même rendu qu'avant (captures clair et sombre).

### Lot 3 — Factorisation des doublons
- **Étapes** :
  - DUP-01 : `toggleLetter` commun dans `lib/scoring.ts` ;
  - DUP-03 : taille de séance, délais de rappel et nombre de thèmes passés en paramètre des textes ;
  - FAC-02 : `variant` sur `TrainingLink` ;
  - DUP-02 : `AnswerOptionList` et `CorrectionOptionList` ;
  - DUP-04 : `ScreenHeader`, classe commune des petits titres, `parseJsonObject`.
- **Fichiers touchés** : `src/lib/examSession.ts`, `src/lib/trainingSession.ts`, `src/lib/scoring.ts`, `src/texts.ts`, pages et composants qui appellent ces textes, `TrainingLink.tsx`, `ReviewCard.tsx`, `LevelTestCard.tsx`, `LevelTestSummary.tsx`, `QuestionScreen.tsx`, `TrainingQuestionScreen.tsx`, `CorrectionCard.tsx`, `ResultScreen.tsx`, `TrainingResultScreen.tsx` et leurs CSS, `global.css`, `lib/savedChecks.ts`, `lib/savedExam.ts`, `lib/savedTraining.ts`.
- **Vérification après coup** :
  - `npm run check` (les contrôles de l'examen et de l'entraînement couvrent `toggleLetter` et la relecture des enregistrements) ;
  - parcours examen (20 s, 30 min) et entraînement (thème, erreurs, à revoir, test de niveau) ;
  - captures avant / après au format téléphone, clair et sombre : rendu identique attendu.

### Lot 4 — Découpage
- **Étapes** :
  - TAI-02 : `getCheckedResults` dans `lib/trainingSession.ts`, avec son contrôle ;
  - TAI-01 : exception notée dans CLAUDE.md (option 1) ou découpage en `src/texts/` (option 2).
- **Fichiers touchés** : `src/components/TrainingSession.tsx`, `src/lib/trainingSession.ts`, `tools/check-training.mjs` ; `CLAUDE.md` ou `src/texts/`.
- **Vérification après coup** : `npm run check` ; pendant une séance, le compteur « 5 bonnes sur 7 » de l'en-tête doit rester juste, avant et après « Vérifier ».

### Lot 5 — Clarté et commentaires
- **Étapes** : COM-01 (commentaires mis à jour), CLA-01 (`getNewSessionLabel`), CLA-02 (commentaire du double mélange), CLA-03 (note dans ARCHITECTURE.md).
- **Fichiers touchés** : les fichiers listés en COM-01, `src/components/trainingTopicDisplay.ts`, `src/components/TrainingSession.tsx`, `src/lib/trainingDraw.ts`, `Docs/ARCHITECTURE.md`.
- **Vérification après coup** : `npm run build`, `npm run lint`, `npm run check` ; bilan du test de niveau sans bouton « Nouvelle séance », bilan d'un thème avec « Nouvelle séance sur ce thème », bilan d'une révision avec « Nouvelle révision ».

**Question à trancher** (hors constats) : dans l'historique, le test de niveau et les révisions portent la même pastille « Entraînement » que les séances par thème (`AttemptOutcomePill`). C'est le choix fait en M2.2, et le titre de la ligne les distingue déjà (« Test de niveau », « Révision des erreurs »). Une pastille propre au test de niveau est possible, mais c'est une décision d'interface, pas une correction.

## Points positifs
- **Logique pure et vérifiée** : tout ce que M2 a ajouté (calendrier de Leitner, liste des erreurs, tirage « jamais vues d'abord », score par thème, sujets de séance) est fait de fonctions sans affichage, avec l'heure passée en paramètre, et chaque règle a ses contrôles dans `tools/check-*.mjs`, y compris des contre-tests.
- **Rien n'est stocké en double** : le calendrier de répétition espacée et la liste des erreurs sont recalculés à partir de l'historique. Il n'y a donc aucune donnée à synchroniser ou à faire migrer, ce qui facilitera les comptes (M6).
- **Un seul moteur d'entraînement pour quatre sujets** : thème, erreurs, à revoir et test de niveau passent par les mêmes `TrainingLauncher`, `TrainingSession` et `useTrainingSession`, avec un sujet (`TrainingTopic`) validé à l'entrée (adresse, enregistrement).
- **Format d'enregistrement versionné** : `savedTraining` est passé en version 2 proprement, et une ancienne séance est ignorée au lieu de faire planter l'app.
- **Bugs documentés et corrigés à la racine** : K-007 (séance précédente enregistrée sous le nouveau sujet) et K-008 (titres en 13 px) ont un commentaire à l'endroit corrigé, et un relevé automatique confirme qu'il n'y a plus de texte sous 16 px.
- **Règles du projet respectées** : aucun texte en dur, aucune couleur en dur, juste/faux signalé par icône et texte, focus déplacé à chaque question, choix de l'utilisateur datés dans les commentaires.
