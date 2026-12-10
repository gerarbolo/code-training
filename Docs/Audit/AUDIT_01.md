# Audit de code n°01

- **Date** : 2026-12-09
- **Milestone** : M0 — Fondations et prototype (voir Docs/MILESTONES.md)
- **Périmètre** : `src/` (application : 33 fichiers TS/TSX/CSS), `tools/` (chaîne d'extraction : `parse.mjs`, `themes.mjs`, `extract_pdf.swift`, `crop_signs.swift`), fichiers de configuration (`vite.config.ts`, `index.html`, `package.json`). Exclus : `node_modules/`, `dist/`, `src/data/*.json` (générés ; leur cohérence a toutefois été contrôlée), `tools/out/`.
- **Audit précédent** : premier audit

> Rapport en lecture seule : aucun fichier de code n'a été modifié pendant cet audit.

## Synthèse

| Catégorie | 🔴 Critique | 🟠 Important | 🟡 Mineur |
|---|---|---|---|
| Bugs | 0 | 1 | 2 |
| Code mort | 0 | 0 | 4 |
| Code dupliqué | 0 | 0 | 3 |
| Commentaires | 0 | 0 | 3 |
| Clarté | 0 | 1 | 4 |
| Taille | 0 | 2 | 0 |
| Factorisation | 0 | 0 | 2 |
| **Total** | **0** | **4** | **18** |

**État général** : le code est en bonne santé pour une fin de fondations. Aucun constat critique, aucun fichier ni fonction démesuré, aucun bloc copié-collé détecté. La logique d'examen est bien séparée de l'affichage (fonctions pures dans `src/lib/`), les textes et les couleurs sont centralisés, et les commentaires expliquent le *pourquoi*. Les deux priorités sont : **(1)** le bouton « retour » du téléphone qui fait perdre un examen en cours sans prévenir, à traiter avec la reprise d'examen (M1.2) ; **(2)** la lisibilité des scripts d'extraction (`tools/`), écrits avant les règles de code du projet : lignes très denses, noms d'une lettre, expressions régulières de plusieurs centaines de caractères. Le reste est du rangement mineur.

## Mesures

Mesures faites avec `measure.py` et `duplicates.py`, puis vérifiées à la lecture.

| Indicateur | Valeur | Audit précédent |
|---|---|---|
| Fichiers source | 45 | — |
| Lignes de code | 2 677 | — |
| Fichiers > 1000 lignes | 0 | — |
| Fonctions > 50 lignes | 5 (4 détectées par le script + 1 trouvée à la lecture dans `parse.mjs`) | — |
| Fonctions > 100 lignes | 0 (mais le programme principal de `parse.mjs` fait 160 lignes hors fonction, voir TAI-01) | — |
| Blocs dupliqués | 0 | — |

### Fichiers les plus longs
| Fichier | Lignes | Taux de commentaires |
|---|---|---|
| `tools/parse.mjs` | 252 | 17,9 % |
| `src/styles/global.css` | 123 | 19,5 % |
| `src/components/ResultScreen.module.css` | 117 | 3,4 % |
| `src/texts.ts` | 97 | 10,3 % |
| `src/components/QuestionScreen.tsx` | 84 | 6,0 % |
| `src/components/ResultScreen.tsx` | 82 | 3,7 % |
| `src/components/CorrectionScreen.tsx` | 82 | 3,7 % |
| `src/lib/examSession.ts` | 71 | 28,2 % |

Les taux « faibles » des fichiers CSS et des composants d'écran ne sont pas un problème : il s'agit surtout de balisage et de déclarations qui se lisent seules. Les taux « élevés » de `lib/content.ts` (49 %) et `lib/scoring.ts` (54 %) sont justifiés : ils documentent l'API et le barème officiel, sans paraphrase.

### Contrôles de cohérence des données (`src/data/`)
- 3 200 ordres d'affichage, tous des permutations valides de A–D.
- 500 questions, toutes dans l'un des 10 thèmes ; aucune réponse en double dans une question.
- 30 images de panneaux, toutes présentes dans `public/images/panneaux/`.

## Suivi de l'audit précédent
Premier audit : sans objet.

## Constats

### 1. Bugs

#### BUG-01 🟠 Le geste « retour » ou le rechargement de la page fait perdre l'examen en cours sans prévenir — avéré
- **Où** : `src/components/ExamSession.tsx:35-39` (seul le bouton ✕ demande une confirmation), `src/App.tsx:21`
- **Problème** : pendant un examen, le bouton « retour » d'Android, le glissement « retour » de l'iPhone, la touche retour du navigateur ou un rechargement de la page quittent l'examen immédiatement. Les réponses déjà données sont perdues, et l'examen repart de la question 1 au retour. Sur téléphone, le glissement depuis le bord de l'écran se déclenche facilement par accident.
- **Recommandation** : traiter avec F-009 (reprise d'un examen interrompu, M1.2). Garder l'examen en cours dans le stockage du navigateur à chaque validation, et le proposer à la reprise en revenant sur la série ; c'est plus robuste que de bloquer la navigation. Remarque : le blocage de navigation de React Router (`useBlocker`) n'existe qu'en mode « data » (`createBrowserRouter`), pas dans le mode déclaratif choisi (ARCHITECTURE.md) : ne pas partir dans cette direction sans en discuter. En attendant, un avertissement du navigateur avant de fermer ou recharger la page (`beforeunload`) couvrirait le rechargement, mais pas le geste retour.

#### BUG-02 🟡 Filtre « Erreurs (0) » : liste vide sans explication — avéré
- **Où** : `src/components/CorrectionScreen.tsx:58-64` et `76-88`
- **Problème** : après un 40/40, l'écran s'ouvre bien sur « Toutes (40) ». Mais si l'on touche « Erreurs (0) », la liste devient vide, sans message.
- **Recommandation** : n'afficher les deux filtres que s'il y a au moins une erreur, ou afficher un court texte (« Aucune erreur dans cet examen. ») quand la liste filtrée est vide. Le texte va dans `texts.ts`.

#### BUG-03 🟡 Des données mal générées passeraient sans alerte et donneraient un écran blanc — probable
- **Où** : `tools/parse.mjs:333` (le script termine toujours « avec succès »), `tools/themes.mjs:90` (repli `'inconnu'`), `src/lib/content.ts:13-14` (les JSON sont typés par simple affirmation `as`), `src/lib/content.ts:57-67` (erreur levée si une question manque), `src/App.tsx` (pas d'écran d'erreur)
- **Problème** : aujourd'hui, les données sont propres (0 anomalie). Mais si une future régénération produisait une question non classée (`theme: 'inconnu'`) ou une série qui référence une question absente, rien n'arrêterait la chaîne. L'app afficherait un thème vide, ou s'arrêterait sur un écran blanc au milieu d'un examen. La seule protection est de penser à lire `tools/out/rapport.md`.
- **Recommandation** : à la fin de `parse.mjs`, terminer en erreur (`process.exitCode = 1`, avec le message) s'il y a des anomalies ou des questions non classées. Ainsi la chaîne de commandes du README s'arrête d'elle-même. C'est simple et suffisant ; un écran d'erreur dans l'app n'est pas nécessaire pour l'instant.

### 2. Code mort

#### MORT-01 🟡 Texte d'interface jamais utilisé
- **Où** : `src/texts.ts:9` (`tagline`)
- **Problème** : `texts.tagline` n'est affiché nulle part. La même phrase est écrite en dur dans `index.html:6` (balise `description`), où `texts.ts` ne peut pas être utilisé.
- **Recommandation** : supprimer `tagline` de `texts.ts`.

#### MORT-02 🟡 Exports inutilisés dans `lib/content.ts`
- **Où** : `src/lib/content.ts:20` (`LETTERS`), `:36` (`getQuestionById`), `:77-83` (`reperes`, `conseils`, `sources`)
- **Problème** : `LETTERS` et `getQuestionById` ne servent qu'à l'intérieur du fichier, alors qu'ils sont exportés. `reperes`, `conseils` et `sources` ne sont utilisés nulle part avant M4 (fiches pédagogiques), mais leurs JSON sont déjà chargés dans l'app. La règle du projet est « pas de code pour plus tard » (CLAUDE.md, section 2).
- **Recommandation** : retirer le mot `export` de `LETTERS` et `getQuestionById`. Retirer `reperes`, `conseils`, `sources` et leurs imports JSON ; ils reviendront avec M4.1 (rien n'est perdu : les JSON restent générés par `parse.mjs`).

#### MORT-03 🟡 Variables de style définies mais jamais utilisées
- **Où** : `src/styles/global.css:22` (`--brand-slate`), `:40` et `:90` (`--color-line`), `:45` (`--color-panel-accent`)
- **Problème** : ces trois variables ne sont utilisées par aucun composant. Elles viennent du prototype (filets de liste, sur-titres de panneau, couleur de décor).
- **Recommandation** : garder `--brand-slate`, qui fait partie de la palette documentée dans DESIGN.md, et supprimer `--color-line` et `--color-panel-accent` jusqu'au premier composant qui en aura besoin (liste d'historique, panneau d'étape). Ou les garder en ajoutant « (prévu : …) » dans leur commentaire. À trancher avec l'utilisateur.

#### MORT-04 🟡 Champ `occurrences` écrit mais jamais lu
- **Où** : `tools/parse.mjs:235` et `:243`
- **Problème** : chaque question de `questions.json` porte un compteur `occurrences` (nombre de séries où elle apparaît). Ni l'app, ni `crop_signs.swift`, ni le rapport ne s'en servent ; il alourdit le JSON chargé par l'app.
- **Recommandation** : soit l'afficher dans `rapport.md` (par exemple « questions présentes dans le plus de séries »), soit le supprimer. Le champ `pdf`, lui, est utilisé par `crop_signs.swift` : à garder.

### 3. Code dupliqué

#### DUP-01 🟡 Les noms des 10 thèmes sont écrits à deux endroits
- **Où** : `tools/themes.mjs:10-21` et `src/texts.ts:36-47`
- **Problème** : renommer un thème dans l'un sans l'autre donnerait un rapport d'extraction et une app qui ne parlent pas pareil.
- **Recommandation** : la duplication est acceptable, car les outils ne doivent pas dépendre de l'app et `texts.ts` doit rester le seul fichier des textes (traduction future). Ajouter dans les deux fichiers un commentaire qui renvoie à l'autre (« garder en accord avec … »).

#### DUP-02 🟡 Petits blocs CSS répétés entre écrans
- **Où** :
  - bouton-icône : `QuestionScreen.module.css:17` (`.quit`) et `CorrectionScreen.module.css:18` (`.back`), quasiment identiques ;
  - en-tête « CODE TRAINING » : `Layout.module.css:15-33` (`.header`, `.brand`) et `ResultScreen.module.css:11-27` ;
  - « pas de contour sur un titre qui reçoit le focus par le code » : `ResultScreen.module.css:30` et `CorrectionScreen.module.css:40`.
- **Problème** : une retouche de style (taille de la croix, lettrage de l'en-tête) devra être faite à plusieurs endroits.
- **Recommandation** :
  - créer un composant `IconButton` (bouton carré de 44 px avec une icône et un `aria-label`), utilisé par Quitter et Retour ;
  - déplacer la règle du titre focalisé dans `global.css` (`[tabindex='-1']:focus { outline: none; }`), avec son commentaire ;
  - pour l'en-tête, attendre M1 : un second écran « hors Layout » montrera s'il vaut un composant `PageHeader`.

#### DUP-03 🟡 Valeurs magiques répétées
- **Où** :
  - « 35 » écrit en toutes lettres : `src/texts.ts:19-20` (`home.intro`) et `:78` (`result.message.red`), alors que `PASS_MARK` existe (`lib/scoring.ts`) ;
  - mise en forme « Série 01 » : `src/texts.ts:31` et `:89` (même `padStart(2, '0')`) ;
  - arrondis en pixels au lieu des variables : `AnswerOption.module.css:22` (12px), `CorrectionOption.module.css:12` (14px), `ResultScreen.module.css:84, 91` (18px, 14px) ;
  - couleur du contour clavier en mode sombre : `global.css:142-145` et `AnswerOption.module.css:60-63`.
- **Problème** : changer le seuil, le format d'un numéro ou un arrondi demande de penser à plusieurs fichiers.
- **Recommandation** :
  - passer le seuil en paramètre des textes concernés (`(passMark: number) => …`) ;
  - créer une petite fonction `formatSeriesNumber(no)` en haut de `texts.ts`, utilisée par les deux libellés ;
  - ajouter une variable `--radius-panel` (14 px) pour les liserés « panneau » ;
  - créer une variable `--color-focus` (bleu nuit, ciel en sombre) utilisée par les deux contours clavier.

### 4. Commentaires

#### COM-01 🟡 Commentaire inexact sur les types des données
- **Où** : `src/types/content.ts:1-3`
- **Problème** : le commentaire dit que les types « décrivent exactement les fichiers de src/data/ ». En réalité, `questions.json` contient aussi `pdf` et `occurrences`, absents du type `Question`.
- **Recommandation** : écrire « décrivent les champs utilisés par l'app » et citer les champs réservés aux outils (`pdf`, utilisé par `crop_signs.swift`).

#### COM-02 🟡 Documentation d'architecture légèrement périmée
- **Où** : `Docs/ARCHITECTURE.md:94` (module Données, « Utilisé par : les pages »)
- **Problème** : `lib/content.ts` est maintenant aussi utilisé par des composants (`ExamSession`, `QuestionScreen`, `CorrectionScreen`).
- **Recommandation** : « Utilisé par : les pages et les écrans d'examen ».

#### COM-03 🟡 Le rôle de `explanationVariants` n'est pas expliqué
- **Où** : `tools/parse.mjs:236-242` et `:262`
- **Problème** : le script note les explications différentes d'une même question, sans dire pourquoi. C'est en fait un contrôle : la vérification que deux questions différentes n'ont pas été fusionnées par erreur (0 cas aujourd'hui).
- **Recommandation** : ajouter une ligne de commentaire qui dit ce *pourquoi*.

### 5. Clarté

#### CLA-01 🟡 `parse.mjs` : lignes denses et noms d'une lettre
- **Où** : `tools/parse.mjs:45, 80, 104, 202, 272` (plusieurs instructions sur une ligne) ; noms `q`, `c`, `t`, `s`, `m`, `w`, `ps`, `qs`, `full` dans les lignes 67-120 et 192-301
- **Problème** : écrit avant les règles de code du projet (CLAUDE.md, section 2). Il se suit grâce aux commentaires de section, mais une relecture dans quelques mois demandera un effort.
- **Recommandation** :
  - une instruction par ligne ;
  - des noms explicites (`question`, `correction`, `text`, `seriesData`, `where`) ;
  - le même style que `src/`. À faire en même temps que TAI-01.

#### CLA-02 🟠 `themes.mjs` : expressions régulières illisibles
- **Où** : `tools/themes.mjs:68-83`
- **Problème** : chaque thème est une seule expression régulière, jusqu'à environ 400 caractères sur une ligne (`/victime|secours|défibrillateur|…/`). Il est difficile de retrouver un mot-clé, de voir ce qui est attrapé (par exemple `anticip`, `à pied`) ou d'en ajouter un sans casser l'expression. C'est pourtant le fichier qu'on touche pour corriger un classement.
- **Recommandation** : décrire chaque règle par une liste de mots-clés, un par ligne, et la transformer en expression régulière avec une petite fonction commentée. Avant / après :
  ```js
  // avant
  ['secours', /victime|secours|défibrillateur|arrêt cardiaque|…/],
  // après
  rule('secours', ['victime', 'secours', 'défibrillateur', 'arrêt cardiaque', …]),
  ```
  Les quelques motifs « vraiment » réguliers (`urgence\b.*numéro`, `\babs\b`) restent possibles, écrits à part et commentés. Vérification : régénérer, puis comparer `questions.json` avant et après (aucune différence attendue).

#### CLA-03 🟡 `crop_signs.swift` : boucle de rognage condensée
- **Où** : `tools/crop_signs.swift:53-59`
- **Problème** : deux boucles imbriquées sur une seule ligne, et un calcul de rectangle sur trois lignes peu lisible (`w`, `h`, `r`).
- **Recommandation** :
  - déplier les boucles ;
  - nommer le seuil de transparence (`let visibleAlpha = 8`) ;
  - calculer `left`, `top`, `right`, `bottom` avant de construire le rectangle.

#### CLA-04 🟡 `QuestionScreen` mélange deux façons de lire ses paramètres
- **Où** : `src/components/QuestionScreen.tsx:26-27`, `43`, `86`, `92`
- **Problème** : certains paramètres sont extraits en tête (`displayed`, `number`…), d'autres lus via `props.onQuit`, `props.onToggle`, `props.onValidate`. Les autres composants extraient tout.
- **Recommandation** : extraire tous les paramètres dans la signature, comme ailleurs.

#### CLA-05 🟡 Les scripts `tools/` ne suivent pas la mise en forme du projet
- **Où** : `package.json:11` (`prettier --write src`)
- **Problème** : Prettier ne passe que sur `src/`. Les scripts `.mjs` ont donc un autre style (points-virgules, lignes longues), d'où une impression de deux projets différents.
- **Recommandation** : étendre la commande à `tools/*.mjs` (`prettier --write src tools`), en gardant `tools/out/` exclu dans `.prettierignore`.

### 6. Taille des fichiers et fonctions

#### TAI-01 🟠 `parse.mjs` : programme principal de 160 lignes hors fonction
- **Où** : `tools/parse.mjs:174-333` ; en particulier la fonction passée à `forEach`, lignes 198-249 (52 lignes)
- **Problème** : après les fonctions de lecture, tout le reste s'enchaîne au niveau du fichier : fusion questions + corrigés, contrôles, dédoublonnage, identifiants, statistiques, écriture des JSON et du rapport. Le script ne l'a pas comptée comme une fonction, mais c'est l'équivalent d'une fonction de plus de 100 lignes. Le seul vrai rempart est le découpage en sections commentées. Ce n'est pas classé critique, car c'est un outil lancé rarement, déjà vérifié par un rapport et une comparaison avec le texte brut.
- **Découpage proposé** (même fichier, fonctions nommées d'après ce qu'elles font) :
  - `readAllSeries(pages)` — lignes 174-185 ;
  - `checkQuestion(question, correction, where)` — contrôles des lignes 200-210 ;
  - `addToBank(bank, question, correction)` — dédoublonnage, lignes 212-243 ;
  - `buildSeries(seriesData, bank)` — ordre d'affichage, lignes 244-250 ;
  - `assignIdsAndThemes(questions)` — lignes 256-263 ;
  - `computeThemeDistribution(seriesOut)` — lignes 268-276 ;
  - `writeDataFiles(…)` et `buildReport(…)` — lignes 281-331 ;
  - un court `main()` qui les appelle dans l'ordre.

#### TAI-02 🟠 Quatre composants d'écran dépassent 50 lignes
- **Où** :
  - `src/components/ResultScreen.tsx:19` (79 lignes) ;
  - `src/components/CorrectionScreen.tsx:22` (74 lignes) ;
  - `src/components/QuestionScreen.tsx:26` (73 lignes) ;
  - `src/components/ExamSession.tsx:21` (66 lignes).
- **Problème** : c'est surtout du balisage, et chacun reste lisible. Mais ils dépassent la cible de 40 lignes du projet (CLAUDE.md) et vont grossir en M1 : chrono 30 min ou sans chrono dans la barre du haut, conseil de fin de série dans le résultat, historique.
- **Découpage proposé** :
  - `ExamTopBar` (bouton Quitter, barre d'avancement, chrono), sorti de `QuestionScreen` : c'est la partie qui changera en M1.2 ;
  - `ScoreBar` (barre du score avec le repère du seuil et l'échelle), sorti de `ResultScreen` ;
  - `CorrectionFilters` (les deux pastilles), sorti de `CorrectionScreen` ;
  - `ExamSession` redescendra sous 50 lignes avec FAC-02.

### 7. Factorisation et simplification

#### FAC-01 🟡 Même petit mécanisme « focus sur le titre » copié trois fois
- **Où** : `src/components/QuestionScreen.tsx:29-35`, `ResultScreen.tsx:28-33`, `CorrectionScreen.tsx:34-37`
- **Problème** : trois fois `useRef` + `useEffect(() => ref.current?.focus())`, avec un commentaire présent seulement dans deux cas.
- **Recommandation** : un petit hook `useFocusOnChange(value)` (dans `src/lib/`), qui renvoie la référence à poser sur le titre et explique une seule fois pourquoi (annonce par le lecteur d'écran). Gain modeste : à faire seulement avec TAI-02.

#### FAC-02 🟡 Le résultat de l'examen est calculé à deux endroits
- **Où** : `src/components/ExamSession.tsx:60-62` (score, questions sans réponse) et `src/components/CorrectionScreen.tsx:23-29` (juste/faux de chaque question)
- **Problème** : la même correction est faite deux fois, de deux façons : `computeScore` d'un côté, `isAnswerCorrect` question par question de l'autre. En M1.5, l'historique aura besoin du même résultat ; un troisième calcul serait tentant.
- **Recommandation** : une fonction pure `correctExam(questions, answers)` dans `lib/scoring.ts`, qui renvoie `{ score, unansweredCount, results: [{ number, displayed, selected, isCorrect }] }`. `ExamSession` l'appelle une fois et passe le résultat aux deux écrans. `computeScore` devient alors inutile ou interne.

## Plan de nettoyage

| Lot | Contenu | Constats | Effort | Risque | Quand |
|---|---|---|---|---|---|
| 1 | Corrections de bugs | BUG-02, BUG-03 | S | Faible | Avant M1 |
| — | Examen perdu par le geste retour | BUG-01 | M | Moyen | Avec M1.2 (F-009, reprise d'examen) |
| 2 | Suppression du code mort | MORT-01 à MORT-04 | S | Faible | Avant M1 |
| 3 | Factorisation des doublons | FAC-02, DUP-02, DUP-03, DUP-01 | M | Faible | Avant M1 (FAC-02 surtout) |
| 4 | Découpage fichiers / fonctions | TAI-02 (+ FAC-01), TAI-01 | M | Moyen | TAI-02 avant M1.2 ; TAI-01 à la prochaine modification de `tools/` |
| 5 | Clarté et commentaires | CLA-04, COM-01 à COM-03, CLA-05, CLA-01, CLA-02, CLA-03 | M | Faible | `src/` avant M1 ; `tools/` avec le lot 4 |

### Lot 1 — Corrections de bugs
- **Étapes** :
  - BUG-02 : message ou masquage du filtre quand il n'y a aucune erreur (texte dans `texts.ts`) ;
  - BUG-03 : `parse.mjs` termine en erreur s'il y a des anomalies ou des questions non classées.
- **Fichiers touchés** : `src/components/CorrectionScreen.tsx`, `src/texts.ts`, `tools/parse.mjs`.
- **Vérification après coup** :
  - passer un examen à 40/40 (ou simuler toutes les bonnes réponses) et toucher « Erreurs (0) » ;
  - relancer `node tools/parse.mjs` : il doit toujours finir sans erreur avec les données actuelles. Ajouter temporairement une anomalie et vérifier qu'il échoue.

### Lot 2 — Suppression du code mort
- **Étapes** : supprimer `tagline` ; retirer les exports inutiles et les fiches non encore affichées de `lib/content.ts` ; trancher pour les deux variables CSS ; décider du sort de `occurrences` dans `parse.mjs`.
- **Fichiers touchés** : `src/texts.ts`, `src/lib/content.ts`, `src/styles/global.css`, `tools/parse.mjs` (+ régénération de `questions.json` si `occurrences` part).
- **Vérification après coup** : `npm run build` (TypeScript signale tout usage oublié), `npm run lint`, et un parcours accueil → série → examen → résultat → correction.

### Lot 3 — Factorisation des doublons
- **Étapes** :
  - FAC-02 : `correctExam` dans `lib/scoring.ts`, utilisé par `ExamSession`, qui transmet aux écrans ;
  - DUP-02 : composant `IconButton` et règle commune du titre focalisé ;
  - DUP-03 : seuil passé aux textes, `formatSeriesNumber`, `--radius-panel`, `--color-focus` ;
  - DUP-01 : commentaires croisés.
- **Fichiers touchés** : `src/lib/scoring.ts`, `src/components/ExamSession.tsx`, `ResultScreen.tsx`, `CorrectionScreen.tsx`, `QuestionScreen.tsx` et leurs CSS, nouveau `src/components/IconButton.tsx`, `src/texts.ts`, `src/styles/global.css`, `tools/themes.mjs`.
- **Vérification après coup** :
  - rejouer le contrôle de logique sur la Série 01 (40/40, 35 → vert, 34 → orange, barème, chrono) et le parcours complet avec 3 erreurs volontaires (37/40, « 3 erreurs ») ;
  - vérifier au clavier le contour sur une réponse, en mode clair et en mode sombre.

### Lot 4 — Découpage fichiers / fonctions
- **Étapes** :
  - TAI-02 : sortir `ExamTopBar`, `ScoreBar`, `CorrectionFilters` (avec FAC-01) ;
  - TAI-01 : réorganiser `parse.mjs` en fonctions nommées et un `main()`, sans changer le résultat.
- **Fichiers touchés** : `src/components/` (3 nouveaux composants + CSS), `tools/parse.mjs`.
- **Vérification après coup** :
  - écrans : captures avant / après au format téléphone, clair et sombre (rendu identique attendu) ;
  - `parse.mjs` : copier `src/data/` avant, relancer la chaîne, puis comparer (`diff -r`) : **aucune différence attendue**. Vérifier aussi que `rapport.md` donne les mêmes chiffres (500 questions, 0 anomalie, 49/80 séries à 4×10).

### Lot 5 — Clarté et commentaires
- **Étapes** :
  - CLA-04, COM-01, COM-02, COM-03 : petites retouches immédiates ;
  - CLA-05 : Prettier sur `tools/` ;
  - CLA-01, CLA-02, CLA-03 : réécriture lisible des outils, en même temps que TAI-01.
- **Fichiers touchés** : `src/components/QuestionScreen.tsx`, `src/types/content.ts`, `Docs/ARCHITECTURE.md`, `package.json`, `.prettierignore`, `tools/*.mjs`, `tools/crop_signs.swift`.
- **Vérification après coup** :
  - pour `tools/`, même comparaison `diff -r` de `src/data/` qu'au lot 4 ;
  - pour `crop_signs.swift`, comparer les 30 PNG avant / après (taille en pixels identique) ;
  - pour `src/`, build, lint et parcours complet.

**Suggestion** (hors constats) : les vérifications de la logique d'examen ont été faites avec un script temporaire. Le garder dans le projet (par exemple `tools/check-exam.ts`, lancé par `npm run check`) permettrait de rejouer ces contrôles après chaque lot. C'est un ajout à proposer, pas une obligation.

## Points positifs
- **Logique séparée de l'affichage** : tout le déroulé de l'examen tient dans un « reducer » pur (`lib/examSession.ts`) avec l'heure passée en paramètre. Il a pu être vérifié sans écran, y compris la mise en veille du téléphone.
- **Chrono fidèle et robuste** : calculé depuis une heure limite, il ne dérive pas et ne se met pas en pause quand le téléphone dort.
- **Barème et règles métier** codés à un seul endroit (`lib/scoring.ts`), avec la règle officielle en commentaire.
- **Accessibilité pensée dès le départ** : vraies cases à cocher, focus déplacé sur chaque nouvelle question, juste/faux signalé par icône et texte, texte alternatif neutre pour les panneaux, contrastes AA vérifiés en clair et en sombre.
- **Centralisation respectée** : aucun texte en dur dans les composants, aucune couleur en dur dans les CSS de composants, une variable pour chaque rôle de couleur.
- **Commentaires utiles** : en tête de chaque fichier, et sur les choix non évidents (ordre des lignes PDFKit, seuil de taille Vite, fond blanc des panneaux en mode sombre).
- **Chaîne d'extraction contrôlée** : rapport d'anomalies, contraintes vérifiées (4 par thème), comparaison avec le texte brut ; données cohérentes (contrôles de cet audit : 0 incohérence).
- **Documentation à jour** et cohérente avec le code (à un détail près, COM-02).
