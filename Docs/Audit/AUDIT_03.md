# Audit de code n°03

- **Date** : 2026-12-10
- **Milestone** : M3 — Progression (voir Docs/MILESTONES.md) : M3.1 tableau de bord et courbe, M3.2 points faibles par thème, M3.3 indice « prêt pour l'examen », M3.4 date d'examen et plan, M3.5 parcours guidé
- **Périmètre** : `src/` (application) et `tools/check*.mjs` (contrôles automatiques), en lisant en priorité le code ajouté ou modifié en M3 ; suivi des constats des audits n°01 et n°02. Exclus : `node_modules/`, `dist/`, `src/data/*.json` (générés ; leur conformité au PDF est vérifiée par `npm run check`), `tools/out/`.
- **Audit précédent** : [AUDIT_02.md](AUDIT_02.md) (fin de M2)

> Rapport en lecture seule : aucun fichier de code n'a été modifié pendant cet audit. Deux essais ont été faits dans le navigateur pour confirmer BUG-01 et BUG-02 ; ils n'ont rien changé au code.

## Synthèse

| Catégorie | 🔴 Critique | 🟠 Important | 🟡 Mineur |
|---|---|---|---|
| Bugs | 0 | 1 | 1 |
| Code mort | 0 | 0 | 0 |
| Code dupliqué | 0 | 0 | 3 |
| Commentaires | 0 | 0 | 1 |
| Clarté | 0 | 0 | 3 |
| Taille | 0 | 0 | 1 |
| Factorisation | 0 | 0 | 1 |
| **Total** | **0** | **1** | **10** |

**État général** : M3 a ajouté environ 2 000 lignes, et le code reste sain. Les cinq calculs nouveaux sont des fonctions pures, avec l'heure passée en paramètre et des contrôles qui ont tous été contre-testés :
- courbe et jours de suite (`progress.ts`) ;
- taux par thème (`themeRates.ts`) ;
- indice « prêt » (`readiness.ts`) ;
- date d'examen et rythme (`examDate.ts`) ;
- parcours (`guidedPath.ts`).

Rien n'est stocké en double. Tous les constats de l'audit n°02 ont été corrigés.

**Une priorité** : la barre d'onglets en bas de l'écran déborde sur les téléphones de 320 px de large, ou quand on agrandit la page. On voit alors « Historiq » coupé, et la page défile de côté. Ce défaut date de l'ajout du 4ᵉ onglet (M1) et touche tous les écrans ; M3 ne l'a pas causé. Le reste relève du rangement :
- des nombres écrits en toutes lettres dans les textes ;
- un style de lien souligné recopié cinq fois ;
- une règle de saisie (date à partir d'aujourd'hui) restée dans un composant, sans contrôle.

## Mesures

Les mesures ont été faites avec `measure.py` et `duplicates.py`, puis vérifiées à la lecture. `npm run build`, `npm run lint` (0 avertissement) et `npm run check` passent ; ce dernier affiche « Tous les contrôles sont bons » avec 67 contrôles.

| Indicateur | Valeur | Audit précédent |
|---|---|---|
| Fichiers source | 163 (TS, TSX, CSS, MJS, Swift) | 131 |
| Lignes de code | 9 829 | 7 774 |
| Fichiers > 1000 lignes | 0 | 0 |
| Fonctions > 50 lignes | 15 réelles. 11 existaient déjà (écrans couverts par l'exception des 200 lignes, ou constats déjà tranchés) ; 4 sont nouvelles en M3 (voir TAI-01) | 11 |
| Fonctions > 100 lignes | 0. Le script en signale une dans `texts.ts` : fausse alerte, c'est l'objet `texts` et non une fonction | 0 |
| Blocs dupliqués | 8, tous en CSS (dont 1 nouveau en M3, voir DUP-02) | 13 |

### Fichiers les plus longs
| Fichier | Lignes | Taux de commentaires |
|---|---|---|
| `src/texts.ts` | 516 au total (406 hors lignes vides), plafond de 1000 accordé le 2026-12-09 | 19,7 % |
| `tools/parse.mjs` | 302 | 17,9 % |
| `tools/check-training.mjs` | 242 | 8,7 % |
| `tools/check-exam.mjs` | 185 | 9,2 % |
| `tools/check.mjs` | 172 | 16,3 % |
| `tools/check-progress.mjs` | 152 | 11,2 % |
| `src/lib/examSession.ts` | 141 | 30,5 % |

Les nouveaux fichiers de M3 sont tous courts :
- dans `lib/` : 45 à 54 lignes ;
- dans les composants : 96 lignes au plus (`PathRoad.tsx`).

`ExamDateForm.tsx` a un taux de commentaires « faible » (4,7 %), mais c'est surtout du balisage de formulaire, qui se lit seul.

### Contrôles de cohérence des données (`src/data/`)
`npm run check` compare toujours les 80 séries au PDF : les 3 200 questions affichées (énoncé, ordre des réponses, bonnes réponses) et les 80 conseils de fin de série sont conformes. Aucune régénération n'a eu lieu pendant M3.

### Essais faits pendant l'audit
- **Largeur de 320 px** (Accueil avec date et parcours, formulaire de date, Historique, Séries) : le contenu de M3 tient dans l'écran, mais la barre d'onglets déborde (BUG-01).
- **Stockage refusé** au moment d'enregistrer la date d'examen : la date disparaît aussitôt (BUG-02).

## Suivi de l'audit précédent

| Constat AUDIT_02 | État | Commentaire |
|---|---|---|
| BUG-01 (séance remplacée sans avertissement) | ✅ Corrigé | `TrainingConflictScreen` ; KNOWLEDGES K-009 |
| DUP-01 (`toggleLetter` en double) | ✅ Corrigé | `toggleAnswer` dans `lib/scoring.ts`, utilisé par l'examen et l'entraînement |
| DUP-02 (listes de réponses recopiées) | ✅ Corrigé | `AnswerOptionList`, `CorrectionOptionList` |
| DUP-03 (nombres en toutes lettres) | ✅ Corrigé | `intro(size)`, `emptyDetails(days)`, `kicker(themeCount)`. Le même piège est revenu en M3 : voir DUP-01 |
| DUP-04 (petits blocs répétés) | ✅ Corrigé | `ScreenHeader`, `.section-title`, `parseJsonObject` (réutilisé en M3 par `examDate.ts`) |
| COM-01 (commentaires « thème ou erreurs ») | ✅ Corrigé | Vérifié sur `savedTraining.ts` et les autres fichiers cités |
| CLA-01, CLA-02, CLA-03 | ✅ Corrigés | `getNewSessionLabel` renvoie `undefined` ; commentaire du double mélange ; note dans ARCHITECTURE.md |
| TAI-01 (`texts.ts` > 300 lignes) | ✅ Tranché | Exception notée dans CLAUDE.md (plafond de 1000) ; 516 lignes aujourd'hui |
| TAI-02 (`TrainingSession`) | ✅ Corrigé | `getCheckedResults` dans `lib/trainingSession.ts`, avec son contrôle |
| FAC-01 (`MessageScreen`) | ✅ Corrigé | Avec son propre CSS ; utilisé par `ExamPage`, `AttemptPage` et les messages d'entraînement |
| FAC-02 (classes du bouton vert recopiées) | ✅ Corrigé | `TrainingLink` se présente lui-même en bouton vert ; plus aucun import de `ButtonLink.module.css` ailleurs |
| Points `tools/` de l'audit n°01 (TAI-01, CLA-01, CLA-02, CLA-03, CLA-05) | ⏳ Toujours ouverts | Prévus « à la prochaine modification de l'extraction », qui n'a pas eu lieu. Rien à changer au plan |

Aucun constat des audits précédents n'est revenu, et les bugs K-001 à K-009 de KNOWLEDGES.md n'ont pas reparu :
- le parcours passe par `TrainingLink`, qui demande confirmation avant de remplacer une séance (K-009) ;
- aucun texte de moins de 16 px n'a été relevé sur les écrans de M3 (K-008).

## Constats

### 1. Bugs

#### BUG-01 🟠 La barre d'onglets déborde sur un écran de 320 px de large : « Historiq » est coupé et toute la page défile de côté — avéré (essayé dans le navigateur)
- **Où** : `src/components/Layout.module.css:41-58` (`.tabBar` : `display: flex`, `gap: var(--space-l)` soit 24 px, sans retour à la ligne)
- **Problème** : les quatre onglets (Accueil, Séries, Thèmes, Historique) et leurs trois espaces de 24 px demandent environ 295 px. Avec les marges de la page, le dernier onglet finit à 340 px sur un écran de 320 px. Le navigateur ajoute alors un défilement horizontal à **tous** les écrans avec onglets.
  - Ce défaut date de M1 (ajout de l'onglet Historique) : M3 ne l'a pas causé.
  - Il touche les petits téléphones (iPhone SE de 1ʳᵉ génération, certains Android) et quiconque agrandit la page, par exemple 110 % sur un écran de 360 px.
  - La règle d'accessibilité WCAG demande qu'une page reste lisible sans défilement horizontal à 320 px de large (« Reflow », 1.4.10).
- **Recommandation** : laisser les onglets se partager la largeur au lieu d'un espace fixe. Par exemple :
  - `justify-content: space-between` avec un `gap` plus petit ;
  - ou un `gap` qui rétrécit avec l'écran (`clamp(8px, 4vw, 24px)`).

  Ne pas réduire la taille du texte (16 px minimum) ni la hauteur de 44 px des onglets.
- **Vérification** : largeur de 320 px dans le navigateur, page sans défilement horizontal et « Historique » entier ; aucun changement visible à 390 px.

#### BUG-02 🟡 Si le navigateur refuse d'enregistrer, la date d'examen tapée disparaît aussitôt — avéré dans ce cas rare (essayé dans le navigateur)
- **Où** : `src/components/ExamDateCard.tsx:35-39` (`handleSave` relit la date dans le stockage : `setExamDate(loadExamDate())`)
- **Problème** : après « Enregistrer », la carte relit ce qui a été enregistré au lieu d'afficher la date saisie. Quand le stockage est refusé (réglage strict du navigateur), la relecture ne trouve rien, et la plaque revient à « Vous connaissez la date de votre examen ? » sans aucun message. L'utilisateur croit que l'app n'a pas pris sa date. C'est rare : la navigation privée de Safari autorise ce stockage. Partout ailleurs, l'app a choisi de continuer sans rien retenir dans ce cas (`lib/storage.ts`).
- **Recommandation** : afficher directement la date saisie (lieu sans espaces autour), puis l'enregistrer. Elle restera visible pendant la visite, et sera seulement oubliée à la prochaine ouverture, comme le chrono choisi.
- **Vérification** : rejouer l'essai (stockage refusé, puis Enregistrer) : la plaque doit montrer la date ; et sans refus, un rechargement doit toujours la garder.

### 2. Code mort

Rien à signaler.
- Toutes les clés de textes de M3 sont utilisées. Le relevé automatique ne signale que des clés lues par variable (`plans[phase]`, `themes[themeId]`, options de date), vérifiées à la main.
- Toutes les fonctions exportées des nouveaux fichiers de `lib/` servent à l'app ou aux contrôles.
- Quatre constantes ou types sont exportés sans être utilisés ailleurs : `SCORE_CHART_SIZE`, `AVERAGE_WINDOW`, `WEAK_THEME_COUNT`, `RevisionPhase`. C'est sans gêne : ils nomment des choix de l'utilisateur et pourront servir à un texte ou à un contrôle.
- Une branche de `ExamDatePlate.tsx:28` ne peut pas se produire (une date enregistrée mais illisible). Elle est sans risque, voir CLA-02.

### 3. Code dupliqué

#### DUP-01 🟡 Des nombres de l'app sont de nouveau écrits en toutes lettres dans les textes
- **Où** :
  - `src/texts.ts:115` : « Les 10 étapes sont faites », alors que `steps.length` existe ;
  - `src/texts.ts:118-119` : « Visez 38/40 ou plus… », alors que `READY_SCORE` existe ;
  - `src/texts.ts:336` : « à partir de 2 examens blancs », avec le même 2 écrit en dur dans `src/pages/HistoryPage.tsx:51` (`scoreHistory.length >= 2`).
- **Problème** : c'est le piège DUP-03 des audits n°01 et n°02. Si l'on change le seuil « prêt » ou le nombre d'examens qui fait apparaître la courbe, l'app affichera une information fausse.
- **Recommandation** :
  - passer ces valeurs en paramètre des textes (`allDone(stepCount)`, `doneDetails(target, total)`, `tooFew(minimum)`) ;
  - créer une constante `MIN_EXAMS_FOR_CHART = 2` dans `lib/progress.ts`, utilisée par la page et par le texte.

  Les nombres du rythme conseillé (« 3 examens blancs par semaine ») peuvent rester tels quels : ils ne sont écrits nulle part ailleurs.

#### DUP-02 🟡 Le style « lien souligné en forme de bouton » est recopié cinq fois
- **Où** :
  - `src/components/CurrentExamCard.module.css:4-17` (`.abandon`) ;
  - `src/components/PauseSheet.module.css:74-85` ;
  - `src/components/ExamDateForm.module.css:69-81` (`.clear`) ;
  - `src/components/ExamDatePlate.module.css:51-62` (`.edit`) ;
  - en partie `src/components/PathRoad.module.css:64-71` (`.examLink`).
- **Problème** : ces blocs répètent les mêmes réglages : pas de fond, pas de bord, police héritée, graisse 800, soulignement décalé de 4 px, zone de 44 px. Une retouche (épaisseur du soulignement, zone à toucher) devra être faite cinq fois. Le script en a repéré deux ; les trois autres ont été vus à la lecture.
- **Recommandation** : une classe commune `.text-button` dans `global.css`, comme `.section-title`. Chaque composant garde seulement ce qui lui est propre (couleur sur le bleu ou le jaune, contour de focus anthracite sur le jaune).

#### DUP-03 🟡 Pourcentage et « taux après 5 réponses » écrits en double dans les textes
- **Où** :
  - pourcentage : `src/texts.ts:154` (`themesPage.rate`), `:350` (`readiness.percent`) et `:110` (`path.rate`, qui refait le même format à l'intérieur de sa phrase) ;
  - « taux après 5 réponses (N pour l'instant) » : `:158` (`themesPage.rateSoon`) et `:111` (`path.rateSoon`).
- **Problème** : trois façons d'écrire « 38 % » (avec l'espace insécable) et deux fois la même phrase. Une correction de typographie ou de formulation devra être faite à plusieurs endroits, au risque d'oublier l'un d'eux.
- **Recommandation** : un seul `texts.percent(n)` réutilisé par les trois. `path.rateSoon` peut reprendre `themesPage.rateSoon`, précédé de « Réussite : ».

### 4. Commentaires

#### COM-01 🟡 Deux commentaires d'en-tête ne disent plus tout à fait vrai
- **Où** :
  - `src/pages/HistoryPage.tsx:1-4` : l'ordre annoncé (« courbe…, indice « prêt »…, puis la liste ») est inversé, car l'indice est affiché **avant** la courbe. La ligne 3 dépasse aussi 100 caractères ;
  - `src/lib/progress.ts:13-14` : il annonce que les séances d'entraînement ont « 20 questions, choisies parmi les points faibles ». C'est faux pour une séance par thème, qui tire d'abord les questions jamais vues (`lib/trainingDraw.ts`). Le vrai motif est ailleurs : une séance porte sur un seul thème ou sur des erreurs, et ne se compare pas à un examen de 40 questions sur 10 thèmes.
- **Problème** : relus plus tard, ces commentaires tromperaient sur l'ordre de l'écran et sur la raison d'un choix de l'utilisateur.
- **Recommandation** : remettre l'ordre réel dans l'en-tête de `HistoryPage` (et couper la ligne) ; reformuler la raison dans `progress.ts`.

### 5. Clarté

#### CLA-01 🟡 L'étape en cours est reconnue en comparant deux objets
- **Où** : `src/components/PathRoad.tsx:77` (`isCurrent={stop.step === current}`)
- **Problème** : la comparaison marche parce que `current` est le même objet que l'une des étapes (`steps.find(…)` dans `lib/guidedPath.ts`). Mais rien ne l'indique au lecteur, et le jour où `current` serait une copie, aucune étape ne serait marquée « en cours », sans erreur visible.
- **Recommandation** : comparer les numéros d'étape (`stop.step.number === current?.number`).

#### CLA-02 🟡 De petites décisions d'affichage sont cachées dans les textes ou dans une condition peu lisible
- **Où** :
  - `src/texts.ts:124-125` (`stepLabel`) : un objet créé et lu dans la même expression (`${{ done: 'faite', … }[state]}`), dense à lire ;
  - `src/texts.ts:358-359` (`seriesProgress`) : `Math.min(count, needed)` (on n'affiche pas « 4 sur 3 ») est une règle d'affichage rangée dans le dictionnaire de textes, qui doit rester sans logique (exception de CLAUDE.md) ;
  - `src/components/ExamDatePlate.tsx:28` : la condition `examDate && day && phase` couvre un cas impossible (date enregistrée mais illisible, déjà écartée par `parseExamDate`). Il faut la lire deux fois pour comprendre qu'elle signifie simplement « une date est enregistrée ».
- **Problème** : chaque point est petit, mais il complique la lecture et, pour les textes, la future traduction : un traducteur ne devrait trouver que des phrases.
- **Recommandation** :
  - écrire les trois états de `stepLabel` comme des textes séparés (`stepDone`, `stepCurrent`, `stepTodo`) ;
  - faire le `Math.min` dans `ReadinessCard` ;
  - dans `ExamDatePlate`, calculer une seule fois « la date lue » et tester celle-ci.

#### CLA-03 🟡 Le nom `listTitle` sert à trois titres qui ne sont pas des titres de liste
- **Où** : `src/pages/HistoryPage.module.css:3` ; utilisé `src/pages/HistoryPage.tsx:48`, `:50` et `:56` (« Prêt pour l'examen ? », « Vos derniers examens », « Examens et entraînements »)
- **Problème** : le nom date de M1.5, quand seule la liste avait un titre. Il fait croire qu'il ne concerne que la liste.
- **Recommandation** : le renommer `sectionTitle` (il ne fait qu'ajouter des marges à la classe commune `.section-title`).

### 6. Taille des fichiers et fonctions

#### TAI-01 🟡 Quatre nouveaux composants dépassent un peu 50 lignes
- **Où** :
  - `src/components/ExamDateForm.tsx:19` (77 lignes) ;
  - `src/components/ScoreChartPlot.tsx:25` (64) ;
  - `src/components/ReadinessCard.tsx:11` (53) ;
  - `src/components/ExamDateCard.tsx:15` (52).
- **Problème** : ils dépassent le seuil d'attention de 50 lignes, sans être des écrans couverts par l'exception des 200 lignes. À la lecture, ils restent clairs : ce sont surtout du balisage (champs, cercles et lignes du dessin, paragraphes de la carte). Seul `ExamDateForm` contient une vraie règle, la validation de la date, traitée en FAC-01.
- **Recommandation** : ne pas les découper pour la seule longueur. Sortir la validation de `ExamDateForm` (FAC-01) le raccourcira. Les autres fonctions de plus de 50 lignes datent d'avant M3 et ont déjà été jugées dans l'audit n°02.

### 7. Factorisation et simplification

#### FAC-01 🟡 La règle « date d'examen à partir d'aujourd'hui » est dans le formulaire, sans contrôle automatique
- **Où** : `src/components/ExamDateForm.tsx:27-38` (`handleSubmit` : date manquante, puis comparaison `date < today`)
- **Problème** : c'est une règle du métier, la seule de M3 qui ne soit pas dans `lib/` et donc pas couverte par `npm run check`. Elle n'a été vérifiée que dans le navigateur. La comparaison de dates écrites en texte (« 2027-01-14 » < « 2027-02-01 ») est juste, mais seulement parce que le format est vérifié juste avant. Cette dépendance n'apparaît pas si la fonction est déplacée.
- **Recommandation** : une fonction pure dans `lib/examDate.ts`, par exemple `getDateError(date, today)`, qui renvoie `'missing'`, `'past'` ou `null`, avec son contrôle dans `tools/check-exam-date.mjs` (vide, jour inexistant, hier, aujourd'hui, demain). Le formulaire choisit seulement le texte à afficher.

## Plan de nettoyage

| Lot | Contenu | Constats | Effort | Risque | Quand |
|---|---|---|---|---|---|
| 1 | Corrections de bugs | BUG-01, BUG-02 | S | Faible | Avant M4 |
| 2 | Suppression du code mort | — (rien à supprimer) | — | — | — |
| 3 | Factorisation des doublons | DUP-01, DUP-02, DUP-03, FAC-01 | S | Faible | Avant M4 (DUP-01 et FAC-01 surtout) ; DUP-02 peut attendre |
| 4 | Découpage | TAI-01 (rien d'autre que FAC-01) | — | — | — |
| 5 | Clarté et commentaires | COM-01, CLA-01, CLA-02, CLA-03 | S | Très faible | Avant M4 |
| — | Outils `tools/` (audit n°01) | TAI-01, CLA-01, CLA-02, CLA-03, CLA-05 de l'audit n°01 | M | Moyen | À la prochaine modification de l'extraction (inchangé) |

### Lot 1 — Corrections de bugs
- **Étapes** :
  - BUG-01 : barre d'onglets qui se partage la largeur ;
  - BUG-02 : afficher la date saisie au lieu de la relire.
- **Fichiers touchés** : `src/components/Layout.module.css`, `src/components/ExamDateCard.tsx`.
- **Vérification après coup** :
  - à 320 px de large, aucun défilement horizontal et « Historique » entier, sur Accueil, Séries, Thèmes et Historique ; à 390 px, rendu identique à aujourd'hui (captures clair et sombre) ;
  - stockage refusé puis Enregistrer : la plaque montre la date ; sans refus, la date est gardée après rechargement ;
  - noter BUG-01 dans KNOWLEDGES.md (symptôme « Historiq » coupé, défilement de côté).

### Lot 3 — Factorisation des doublons
- **Étapes** :
  - DUP-01 : nombres passés en paramètre des textes, `MIN_EXAMS_FOR_CHART` ;
  - FAC-01 : `getDateError` dans `lib/examDate.ts`, avec son contrôle ;
  - DUP-03 : `texts.percent`, réutilisation de `rateSoon` ;
  - DUP-02 : classe `.text-button` dans `global.css`.
- **Fichiers touchés** : `src/texts.ts`, `src/lib/progress.ts`, `src/lib/examDate.ts`, `tools/check-exam-date.mjs`, `src/pages/HistoryPage.tsx`, `src/components/GuidedPath.tsx`, `ExamDateForm.tsx`, `ThemeRow.tsx`, `ReadinessCard.tsx`, `src/styles/global.css`, et les CSS de `CurrentExamCard`, `PauseSheet`, `ExamDateForm`, `ExamDatePlate`, `PathRoad`.
- **Vérification après coup** :
  - `npm run check`, dont le nouveau contrôle de la date, avec un contre-essai ;
  - mêmes textes affichés qu'avant : Thèmes, Historique (0, 1 et 2 examens), parcours terminé, formulaire de date (vide, hier) ;
  - captures avant / après des cinq liens soulignés, en clair et en sombre.

### Lot 5 — Clarté et commentaires
- **Étapes** : COM-01 (deux en-têtes), CLA-01 (comparaison par numéro), CLA-02 (`stepLabel`, `Math.min`, condition de la plaque), CLA-03 (`sectionTitle`).
- **Fichiers touchés** : `src/pages/HistoryPage.tsx` et `.module.css`, `src/lib/progress.ts`, `src/components/PathRoad.tsx`, `src/components/ReadinessCard.tsx`, `src/components/ExamDatePlate.tsx`, `src/texts.ts`.
- **Vérification après coup** :
  - `npm run build`, `npm run lint`, `npm run check` ;
  - parcours avec une étape en cours (carré vert) ;
  - carte « Prêt » avec 4 séries à 38/40 ou plus (« 3 sur 3 », pas « 4 sur 3 ») ;
  - plaque de date avec et sans date.

**Question à trancher** (hors constats) : sur l'Accueil, trois cartes s'affichent **avant** le grand titre « Entraînez-vous au code de la route » : examen en cours, date d'examen et test de niveau. Leurs titres de niveau 2 viennent donc avant le titre de niveau 1. Un lecteur d'écran qui parcourt les titres rencontre « Faites le point » avant le titre de la page. C'était déjà le cas depuis M1 et M2.4, et ce n'est pas une erreur au sens strict. Deux options :
- remonter le titre en haut de l'Accueil, au-dessus des cartes ;
- garder l'ordre visuel et ajouter en tête un titre de niveau 1 lu seulement par les lecteurs d'écran.

C'est une décision d'interface, à prendre avec M5 (accessibilité) si vous préférez.

## Application du plan (2026-12-10)

À la demande de l'utilisateur (« Règle-moi tous les problèmes »), les lots 1, 3 et 5 ont été appliqués le jour même :
- **Lot 1** : BUG-01 corrigé dans `Layout.module.css` (KNOWLEDGES K-010) ; BUG-02 corrigé avec `cleanExamDate` dans `lib/examDate.ts`, la carte affichant la date nettoyée sans la relire.
- **Lot 3** :
  - DUP-01 : `allDone(stepCount)`, `doneDetails(target, total)`, `tooFew(minimum)` et `MIN_EXAMS_FOR_CHART` ;
  - DUP-02 : classe `.text-button`. Pour qu'elle laisse chaque composant régler sa couleur, `global.css` est maintenant chargé avant les composants (`main.tsx`) ; aucune autre classe globale ne règle les mêmes propriétés qu'un composant. `PathRoad` garde son lien de plaque, qui n'est pas un bouton-lien ;
  - DUP-03 : `texts.percent`, et `path.rateSoon` reprend `themesPage.rateSoon` ;
  - FAC-01 : `getDateError` avec le contrôle `checkDateInput`.
- **Lot 5** : COM-01 (deux en-têtes), CLA-01 (comparaison par numéro d'étape), CLA-02 (`stepStates`, `Math.min` dans `ReadinessCard`, `ExamDateDetails` dans `ExamDatePlate`), CLA-03 (`sectionTitle`).

**Vérifications** :
- `npm run build`, `npm run lint` et `npm run check` passent (68 contrôles) ; 3 contre-essais sur la règle de date ont tous été détectés.
- Dans le navigateur, en clair et en sombre :
  - onglets à 280, 320, 360 et 390 px ;
  - date gardée à l'écran avec le stockage refusé ;
  - messages « date absente » et « date passée » ;
  - les quatre boutons-liens ont les mêmes couleur, marge, soulignement et hauteur qu'avant ;
  - indice « 3 sur 3 » avec 4 séries ;
  - textes de la courbe et du parcours terminé ;
  - écrans d'examen et d'entraînement inchangés ;
  - aucun texte sous 16 px, aucune erreur.

La question de l'ordre des titres de l'Accueil reste à trancher.

## Points positifs
- **Calculs purs et contre-testés** : les cinq règles de M3 sont des fonctions sans affichage, l'heure passée en paramètre. Chacune a un contrôle dont on a vérifié qu'il échoue quand on casse la règle exprès. Deux conditions inutiles ont même été repérées et retirées grâce à ces contre-essais (parcours).
- **Rien n'est stocké en double** : courbe, jours de suite, taux, indice « prêt » et parcours sont recalculés depuis l'historique. Seule la date d'examen est enregistrée, car c'est une saisie de l'utilisateur. La synchronisation des comptes (M6) n'aura rien de plus à faire migrer.
- **Dates robustes** : jours du calendrier calculés à l'heure de l'appareil, avec les passages à l'heure d'été testés (jours de suite, compte à rebours), et un 30 février refusé.
- **Choix de l'utilisateur tracés** : chaque règle de M3 cite dans son commentaire le choix fait et sa date (20 derniers examens, 5 réponses, 3 séries parmi les 10 derniers, rythme par étapes, séance terminée). Le conseil du cahier est cité mot pour mot.
- **Accessibilité soignée** :
  - la courbe se parcourt au clavier et s'annonce au lecteur d'écran, avec la liste de l'historique comme équivalent en tableau ;
  - la route du parcours est une vraie liste ordonnée (« Étape 6, Premiers secours : en cours ») ;
  - le focus est rendu au bouton « Modifier » après le formulaire ;
  - l'état n'est jamais signalé par la couleur seule (forme des marques, ronds pleins ou vides, « Point faible » écrit) ;
  - aucun texte sous 16 px.
- **Réutilisation** : M3 s'appuie sur ce qui existait (`InfoPanel`, `TrainingLink`, `ThemeNumber`, `QuestionNumber`, `parseJsonObject`, `dates.ts`) et a partagé ce qui devait l'être (`WarningSign`, ton `go`, variable `--color-road`).
