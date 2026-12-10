# Architecture — Code Training

Dernière mise à jour : 2026-12-10

## Vue d'ensemble
Code Training est une application web pensée d'abord pour le téléphone, installable comme une app (PWA) et utilisable hors ligne. Les questions ne viennent pas d'un serveur : elles sont extraites une fois pour toutes du PDF du cahier par des scripts (`tools/`), enregistrées en JSON dans `src/data/`, puis intégrées à l'application. La progression de l'utilisateur est gardée dans son navigateur. Des comptes facultatifs avec synchronisation (Supabase proposé) sont reportés en M7 : l'app sert pour l'instant à l'usage personnel de l'utilisateur (décision du 2026-12-10).

État au 2026-12-09 : la chaîne d'extraction et les données existent (M0.1) ; le socle de l'application existe (M0.3) : chargement des données, navigation, style provisoire.

## Stack technique
| Couche | Technologie | Version | Rôle (en clair) |
|---|---|---|---|
| Interface | React | 19.3 | Construit l'interface en briques réutilisables (carte question, bouton réponse, chrono) |
| Langage | TypeScript (mode strict) | 7.0 | JavaScript vérifié avant exécution : refuse par exemple une question sans bonne réponse |
| Outil de build | Vite | 8.4 | Lance l'app en local pendant le développement et prépare la version à mettre en ligne |
| Navigation | React Router (paquet `react-router`) | 8.5 | Gère les écrans (accueil, examen, résultat, statistiques), chacun avec son adresse |
| App installable | vite-plugin-pwa | 2.0 | Installation sur l'écran d'accueil et fonctionnement hors ligne (M5.2) |
| Données de contenu | Fichiers JSON | — | Questions, séries, repères, sources ; intégrés à l'app |
| Progression locale | IndexedDB via `idb-keyval` (historique) ; `localStorage` (examen en cours, chrono choisi, date d'examen) | idb-keyval 6.3 | Petite base de données dans le navigateur, sans serveur ni compte |
| Comptes et synchro | Supabase (proposé si repris) | M7 | Reportés le 2026-12-10 : usage personnel, progression en local |
| Hébergement | GitHub Pages (dépôt public), mise en ligne par GitHub Actions | M6.1 | Sert l'app à l'adresse https://gerarbolo.github.io/code-training/ (dépôt https://github.com/gerarbolo/code-training) ; gratuit ; reconstruit et republie l'app à chaque envoi sur la branche `main` |
| Extraction | Swift + PDFKit (inclus dans macOS), Node.js 24 | Node v24.23.0 | Scripts de `tools/` qui lisent le PDF |

## Dépendances et bibliothèques
| Bibliothèque | Version | Utilisée par (module) | Pourquoi |
|---|---|---|---|
| PDFKit (macOS) | système | `tools/extract_pdf.swift`, `tools/crop_signs.swift` | Lire le texte et dessiner les pages du PDF sans rien installer |
| AppKit (macOS) | système | `tools/crop_signs.swift` | Enregistrer les images en PNG |
| react, react-dom | 19.3.1 | toute l'app | Bibliothèque d'interface |
| react-router | 8.5.3 | `src/App.tsx`, `src/components/Layout.tsx`, pages | Associer une adresse à chaque écran ; liens entre écrans |
| idb-keyval | 6.3.0 | `src/lib/history.ts` | Ranger et relire les examens terminés dans IndexedDB avec 3 fonctions simples (`set`, `get`, `values`), au lieu de l'API IndexedDB, longue à écrire. Choisie par l'utilisateur le 2026-12-09 parmi idb et Dexie (plus puissantes, plus de code ou bien plus lourde). Licence Apache-2.0, 56 Ko |
| @fontsource/archivo, @fontsource/archivo-black | 5.3.1 | `src/styles/global.css` | Polices du prototype (Archivo, Archivo Black) intégrées à l'app : marchent hors ligne et n'envoient rien à Google (RGPD). Licence libre OFL 1.1 |
| vite | 8.4.2 (dév.) | build | Serveur de développement et construction de la version en ligne |
| @vitejs/plugin-react | 6.3.1 (dév.) | `vite.config.ts` | Prise en charge de React par Vite |
| typescript | 7.0.2 (dév.) | build (`tsc -b`) | Vérification des types avant la construction |
| @types/react, @types/react-dom, @types/node | 19.3 / 19.3 / 26.6 (dév.) | TypeScript | Descriptions des types de React et de Node |
| oxlint | 1.97.0 (dév.) | `npm run lint` | Repérer les erreurs courantes (variables inutilisées, règles des hooks React) |
| prettier | 3.10.2 (dév.) | `npm run format` | Mise en forme homogène du code (`.prettierrc.json`) |
| vite-plugin-pwa | 2.0.0 (dév.) | `vite.config.ts` | Rendre l'app installable et utilisable hors ligne (F-037, F-038, M5.2) : écrit le manifest et le service worker (avec Workbox 7.4, fourni avec lui) à chaque `npm run build`. Prévue dès le départ (CLAUDE.md) ; compatible Vite 8 ; licence MIT. À l'installation, npm signale que le script d'installation de `fsevents` (surveillance de fichiers sur macOS, tiré par Rollup via Workbox) n'a pas été lancé : sans effet sur la construction ni sur l'app |

`tools/parse.mjs` n'utilise que Node.js. « dév. » = outil de développement, non livré dans l'app.

## Arborescence
```
App/
├── CLAUDE.md            # consignes du projet pour Claude
├── README.md            # présentation et commandes
├── Docs/                # documentation vivante (ce dossier)
│   └── Design/          # maquettes, planches, éléments graphiques
├── tools/               # scripts d'extraction depuis le PDF (pas livrés dans l'app)
│   ├── extract_pdf.swift   # PDF → texte positionné (tools/out/pages.txt)
│   ├── parse.mjs           # texte → JSON + rapport
│   ├── themes.mjs          # règles de classement par thème
│   ├── crop_signs.swift    # découpe les dessins de panneaux en PNG
│   ├── make_icons.swift    # fabrique les icônes de l'app (PNG) à partir de tools/icons/*.svg
│   ├── icons/              # dessins SVG de l'icône : standard, iPhone, « adaptable » Android
│   ├── check.mjs           # contrôles automatiques de l'app (npm run check)
│   ├── check-exam.mjs      # contrôles de la logique d'examen (barème, chronos, reprise)
│   ├── check-random.mjs    # contrôles de l'examen aléatoire (tirage, thèmes, reprise)
│   ├── check-history.mjs   # contrôles de l'historique (fiche, correction revue, badges)
│   ├── check-training.mjs  # contrôles de l'entraînement (tirage, déroulé, reprise, fiche, erreurs)
│   ├── check-review.mjs    # contrôles de la répétition espacée (calendrier des rappels)
│   ├── check-exam-date.mjs # contrôles de la date d'examen (lecture, jours restants, étapes du rythme)
│   ├── check-signs.mjs     # contrôles du lexique des panneaux (familles, recherche, rangement)
│   ├── check-sources.mjs   # contrôles des sources reliées aux corrections
│   ├── check-report.mjs    # contrôle de l'e-mail de signalement d'erreur
│   ├── check-illustrations.mjs # contrôle des images (schémas, panneaux, aucun fichier en trop)
│   ├── check-settings.mjs  # contrôles des Réglages (lecture, script de index.html identique à l'app)
│   ├── check-pwa.mjs       # contrôles du hors-ligne et de l'installation (construit l'app dans un dossier temporaire)
│   ├── check-level.mjs     # contrôles du test de niveau (score par thème, conseil)
│   ├── check-progress.mjs  # contrôles du tableau de bord (courbe, jours de suite, taux par thème, indice prêt, parcours)
│   ├── check-accessibility.mjs # titre d'onglet de chaque écran, contour clavier des panneaux bleus
│   ├── check-legal.mjs     # textes légaux : liens, typographie, accès depuis Réglages, « noindex »
│   ├── check-texts.mjs     # typographie de tous les textes de l'interface (espaces insécables)
│   ├── pdf-text.mjs        # relecture simplifiée du texte du PDF, pour check.mjs
│   └── out/                # fichiers intermédiaires et rapport d'extraction
├── .github/workflows/deploy.yml # mise en ligne automatique sur GitHub Pages (M6.1)
├── index.html           # page HTML d'entrée (langue fr, titre, « noindex ») ; petit script qui pose thème et taille du texte avant l'affichage
├── package.json         # dépendances et commandes npm
├── vite.config.ts       # réglages de Vite (accès Wi-Fi, seuil de taille, app installable et hors ligne)
├── tsconfig*.json       # réglages de TypeScript (mode strict)
├── src/
│   ├── main.tsx         # point d'entrée : applique les réglages d'apparence, affiche l'app dans la page
│   ├── App.tsx          # plan des adresses → pages
│   ├── texts.ts         # tous les textes de l'interface
│   ├── types/content.ts # types des données (Question, Series…)
│   ├── lib/
│   │   ├── content.ts      # accès aux données (séries, questions, ordre d'affichage)
│   │   ├── scoring.ts      # réponses : cocher (examen et entraînement), barème, score, verdict, correction
│   │   ├── examSession.ts  # déroulé d'un examen (3 chronos, navigation, reprise) : logique pure
│   │   ├── useExamSession.ts   # fait tourner un examen dans React (état, chrono, enregistrement)
│   │   ├── examSubject.ts  # ce sur quoi porte un examen : une série ou un examen aléatoire
│   │   ├── randomExam.ts   # tirage d'un examen aléatoire (4 par thème, réponses mélangées)
│   │   ├── shuffle.ts      # mélange au hasard (Fisher-Yates), hasard remplaçable
│   │   ├── trainingSession.ts  # déroulé d'une séance d'entraînement : logique pure
│   │   ├── useTrainingSession.ts # fait tourner une séance dans React (état, enregistrement)
│   │   ├── trainingTopic.ts  # sujet d'une séance : un thème, une révision ou le test de niveau
│   │   ├── spacedReview.ts # répétition espacée : calendrier des rappels (Leitner)
│   │   ├── dates.ts        # jours du calendrier à l'heure de l'appareil (début de jour ± n jours)
│   │   ├── examDate.ts     # date et lieu de l'examen, jours restants, étape du rythme conseillé
│   │   ├── guidedPath.ts   # parcours guidé : étapes faites, étape en cours, examen débloqué
│   │   ├── progress.ts     # tableau de bord : examens de la courbe, jours de suite
│   │   ├── errorReport.ts  # e-mail « Signaler une erreur » ; adresse de réception (REPORT_EMAIL)
│   │   ├── contact.ts      # adresse de contact des textes légaux (CONTACT_EMAIL, vide pour l'instant)
│   │   ├── publicUrl.ts    # adresse d'un fichier de public/ sous le dossier de publication (/code-training/)
│   │   ├── illustrations.ts # questions illustrées par un schéma et adresse du schéma
│   │   ├── questionSources.ts # source officielle d'une question (règles par sujet)
│   │   ├── signLexicon.ts  # lexique des panneaux : famille officielle, recherche, rangement
│   │   ├── readiness.ts    # indice « prêt pour l'examen » (pourcentage et règle du cahier)
│   │   ├── themeRates.ts   # taux de réussite par thème et 2 points faibles
│   │   ├── levelTest.ts    # test de niveau : score par thème, thème conseillé
│   │   ├── trainingDraw.ts # tirage d'une séance (thème : jamais vues d'abord ; révision)
│   │   ├── savedTraining.ts  # séance en cours enregistrée sur l'appareil, pour la reprendre
│   │   ├── savedChecks.ts  # relecture et vérifications communes des enregistrements
│   │   ├── savedExam.ts    # examen en cours enregistré sur l'appareil, pour le reprendre
│   │   ├── usePageTitle.ts # titre de l'onglet propre à chaque écran (accessibilité)
│   │   ├── appearance.ts   # Réglages : thème (auto, clair, sombre) et taille du texte, lus, enregistrés, appliqués
│   │   ├── timerPreference.ts  # dernier chrono choisi = chrono par défaut des Réglages
│   │   ├── storage.ts      # accès au localStorage, sans planter s'il est refusé
│   │   ├── attempt.ts      # examen ou séance terminés tels qu'ils sont gardés ; badges, erreurs
│   │   ├── history.ts      # historique dans IndexedDB (idb-keyval)
│   │   ├── useAttempts.ts  # charge l'historique pour un écran
│   │   └── useFocusOnChange.ts # focus sur le titre d'un écran (lecteurs d'écran)
│   ├── components/      # éléments réutilisables et écrans de l'examen + leur CSS
│   ├── pages/           # un fichier par écran (+ son CSS)
│   ├── styles/global.css  # variables de couleurs, polices, espacements ; mode sombre (`data-theme`) et tailles du texte (`data-text-size`)
│   └── data/            # données générées (ne pas modifier à la main)
│       ├── questions.json  # banque de 500 questions uniques
│       ├── series.json     # 80 séries (références vers la banque)
│       ├── reperes.json    # fiches « Repères essentiels » (écran Repères et conseils)
│       ├── conseils.json   # conseils du cahier (même écran)
│       └── sources.json    # sources officielles et note de limites (écran Sources et limites)
└── public/
    ├── images/panneaux/ # 30 PNG transparents, un par question « panneau »
    ├── images/schemas/  # 9 schémas SVG faits pour l'app, un par question illustrée
    └── icons/           # icônes de l'app installée (produites par tools/make_icons.swift)
```
Chaque composant a son fichier de style à côté (`Nom.module.css`) : ces styles ne s'appliquent qu'à ce composant.

## Modules
### Extraction (`tools/`)
- **Rôle** : transformer le PDF du cahier en données pour l'app, avec contrôles.
- **Fichiers** : `extract_pdf.swift`, `parse.mjs`, `themes.mjs`, `crop_signs.swift`.
- **Dépend de** : le PDF `../Ressources/Code_Training_80_examens_corriges.pdf`.
- **Utilisé par** : produit `src/data/*.json` et `public/images/panneaux/*.png`.
- **Points d'attention** :
  - L'ordre du texte brut de PDFKit est parfois faux ; on trie les lignes par position (voir KNOWLEDGES K-001).
  - Les identifiants `Q0001…` suivent l'ordre de première apparition dans le PDF. Modifier le PDF peut les renuméroter ; une fois l'app publique, ils doivent rester figés (voir CONTENU.md).
  - Les corrections de thème manuelles (`OVERRIDES` dans `themes.mjs`) sont liées à ces identifiants.

### Données (`src/types/content.ts`, `src/lib/content.ts`) — fait (M0.3)
- **Rôle** : seul point d'accès aux JSON. Fournit `getAllSeries`, `getSeriesById`, `questionCount` et `getDisplayedQuestion` (réponses dans l'ordre de la série et bonnes réponses traduites en lettres affichées), `getSignQuestions` (les 30 questions à panneau, M4.2), `getOfficialSources` et `getSourcesNote` (sources.json, types `OfficialSource` et `SourcesPage`, M4.3), ainsi que `getKeyPoints` (6 fiches de `reperes.json`) et `getStudyTips` (5 conseils de `conseils.json`), au type `GuideSection` `{ titre, texte }` (M4.1).
- **Utilisé par** : les pages et les écrans d'examen (`ExamSession`, `QuestionScreen`, `CorrectionCard`…).
- **Points d'attention** : les composants n'importent jamais les JSON directement. Vérifié : les 3 200 questions des séries s'affichent avec des bonnes réponses identiques au corrigé.

### Moteur d'examen (`src/lib/examSession.ts`, `src/lib/scoring.ts`, `src/lib/useExamSession.ts`, `src/lib/savedExam.ts`, `src/lib/examSubject.ts`, `src/lib/randomExam.ts`) — fait (M0.4, M1.2, M1.4)
- **Sujet de l'examen** (`examSubject.ts`) : un `ExamSubject` = identifiant (`S12` ou `aleatoire`, aussi utilisé dans l'adresse), numéro de série (ou `null`), conseil de fin de série (ou `null`), et la liste des questions avec l'ordre de leurs réponses (même format `{ id, order }` qu'une série). Les écrans d'examen ne connaissent que lui.
- **Examen aléatoire** (`randomExam.ts`, F-002) : `drawRandomExam` regroupe la banque par thème, prend 4 questions au hasard dans chaque thème (sans doublon), mélange les 40, puis mélange l'ordre des réponses de chacune (mélange de Fisher-Yates). Le hasard (`random`) peut être remplacé, pour un tirage reproductible dans les contrôles. Le tirage a lieu quand on touche « Commencer ».
- **Branchement dans React** : `useExamSession(series, start)` démarre un nouvel examen (`{ timerMode }`) ou en reprend un (`{ resumeFrom }`), garde l'état avec `examReducer`, fait tourner le chrono, enregistre l'avancement à chaque changement et fournit des actions simples (`toggle`, `validate`, `goTo`, `finish`, `showCorrection`, `showResult`) ; c'est lui qui lit l'heure au moment de chaque action.
- **Rôle** : tout le déroulé d'un examen, sans affichage. `examReducer` reçoit des actions (`toggle` cocher, `validate`, `goTo` aller à une question, `finish` terminer, `tick` du chrono, `showCorrection`, `showResult`) et renvoie le nouvel état (chrono choisi, question affichée, réponses — une case par question —, heure limite, secondes restantes, étape).
- **Trois chronos** (`TimerMode`) : `perQuestion` (20 s, une question à la fois, pas de retour), `global` (30 min au total, navigation libre avec `goTo`, `finish`), `none` (comme `perQuestion`, sans heure limite). Les actions qui ne correspondent pas au mode sont ignorées (ex. `goTo` en 20 s).
- **Chrono** : on garde l'**heure limite** (de la question en 20 s, de l'examen en 30 min), et le temps restant est recalculé à chaque tic (4 fois par seconde). Ainsi la mise en veille du téléphone ou un changement d'onglet ne met pas le chrono en pause ; en 20 s, au retour, seule la question en cours expire. À 0 : en 20 s la question est validée avec ce qui est coché (vide sinon) ; en 30 min l'examen se termine.
- **Reprise** (F-009) : `getExamProgress` photographie l'examen (chrono, question, réponses, temps restant) ; `savedExam.ts` l'enregistre dans le `localStorage` avec l'identifiant de l'examen et ses questions (format version 2, nécessaire pour retrouver un tirage aléatoire ; un seul examen en cours, effacé à la fin ou à l'abandon) et le relit en vérifiant chaque champ (`parseSavedExam` : un enregistrement abîmé ou d'une autre version est ignoré) ; `loadCurrentExam` le confronte au contenu de l'app avec `rebuildSubject` (série inchangée, questions présentes dans la banque, ordres de réponses valides). `resumeExamState` reprend : en 20 s, la question en cours repart à 20 s pleines (choix de l'utilisateur) ; en 30 min, avec le temps restant au moment de l'interruption.
- **Écrans** : `ExamPage` reprend directement l'examen enregistré pour son adresse ; sinon il affiche `ExamStartScreen` (« Prêt ? », choix du chrono avec `TimerChoice`). `CurrentExamCard` propose Reprendre / Abandonner sur l'Accueil et la liste des séries ; `NewExamCard` lance un examen aléatoire depuis la liste. Les deux reposent sur `InfoPanel` (panneau bleu nuit).
- **Score** : `toggleAnswer` (cocher / décocher une lettre, lettres rangées de A à D : même règle pour l'examen et l'entraînement), `isAnswerCorrect` (barème tout ou rien), `correctExam` (correction complète : score, questions sans réponse, détail par question — **seul** endroit où le résultat est calculé, partagé par les écrans Résultat et Correction, et plus tard par l'historique), `getVerdict` (vert ≥ 35, orange 30–34, rouge < 30), `getOptionStatus` (état d'une réponse dans la correction).
- **Vérifié** : script de contrôle sur la Série 01 avec le corrigé lu dans le texte du PDF (40/40, 35 → vert, 34 → orange, barème, chrono, veille, fin par le temps).
- **Pas encore** : historique des examens terminés (M1.5) — aujourd'hui, recharger la page sur l'écran Résultat le perd.

### Écrans et navigation (`src/App.tsx`, `src/components/`, `src/pages/`)
- Adresses : `/` accueil, `/series` liste des 80 séries, `/examen/:examId` examen (`S01`…`S80`, ou `aleatoire` pour un examen aléatoire), `/themes` liste des thèmes, `/entrainement/:topic` séance d'entraînement (`secours`…, `erreurs` pour la révision des erreurs, `a-revoir` pour la répétition espacée, `test-niveau` pour le test de niveau), `/historique` historique, `/historique/:attemptId` examen ou séance revus (plein écran, comme l'examen), `/reperes` Repères et conseils (M4.1, `GuidePage` avec une `GuideCard` par fiche ; ouvert depuis l'Accueil, le bilan d'examen et la plaque de date la veille), `/panneaux` lexique des panneaux (M4.2, `SignLexiconPage` avec une `SignCard` par panneau ; ouvert depuis Repères et conseils), `/sources` Sources et limites (M4.3, `SourcesPage` ; ouvert depuis Repères et conseils, la ligne d'avertissement de l'Accueil et les corrections), `/reglages` Réglages (M5.1, `SettingsPage` : thème, taille du texte, chrono par défaut ; ouvert par le lien en haut à droite), `*` page introuvable. Sous chaque explication de correction et dans « À retenir », `SourceLink` affiche la source de la question ; `NewTabLink` ouvre ces liens dans un nouvel onglet (« s'ouvre dans un nouvel onglet » lu par les lecteurs d'écran) pour ne pas perdre la correction en cours. En dessous, `ReportErrorLink` (« Signaler une erreur », M4.4) ouvre l'app e-mail.
- `Layout` : en-tête « CODE TRAINING » avec le lien « Réglages » à droite (il passe à la ligne, calé à droite, si le texte très grand ne tient pas), et onglets en bas (Accueil · Séries · Thèmes · Historique), communs à toutes les pages **sauf l'examen et l'entraînement**, affichés en plein écran (sans onglets) pour rester concentré.
- Examen : `ExamPage` (trouve la série ; reprend l'examen enregistré ou affiche `ExamStartScreen` avec `TimerChoice`, qui présente les chronos avec les cartes à cocher communes `ChoiceCards`, aussi utilisées par les Réglages) → `ExamSession` (choisit l'écran de l'étape en cours, dans un `ExamFrame`) → `QuestionScreen` (avec `ExamTopBar`, `QuestionHeading` et `AnswerOptionList`), `ResultScreen` (avec `ScreenHeader`, `ScoreBar` et `ResultStats`), `CorrectionScreen` (avec `CorrectionFilters` et `CorrectionCard`).
- Éléments réutilisables : `Button` (action principale), `ButtonLink` (lien « go » ou secondaire), `IconButton` (✕ Abandonner, ← Retour), `InfoPanel` (panneau bleu nuit), `CurrentExamCard` (examen en cours) et `NewExamCard` (examen aléatoire), `AnswerOption` (case à cocher) et `AnswerOptionList` (les 4 cases d'une question), `QuestionNumber` (rond rouge), `SignImage` (panneau sur cadre blanc), `CorrectionCard`, `CorrectionOption` et `CorrectionOptionList` (réponses corrigées, aussi à l'entraînement), `ScreenHeader` (en-tête « CODE TRAINING » des écrans plein écran), `MessageScreen` (titre, phrase et boutons : série inconnue, examen introuvable, rien à réviser, séance déjà en cours).
- Accessibilité : les réponses sont de vraies cases à cocher ; à chaque question le focus va sur son titre (« Question 3 sur 40 ») ; juste/faux signalé par icône et texte, pas seulement par la couleur. Depuis M5.3 : chaque écran appelle `usePageTitle` (`src/lib/usePageTitle.ts`, titre d'onglet « Séries · Code Training », texte `texts.pageTitle`) ; `Layout` place le focus sur le `h1` de l'écran à chaque changement d'adresse (sauf à l'ouverture de l'app, clé de navigation `default`) ; les écrans plein écran sont dans `FullScreenLayout` (une simple zone `<main>`) ; `PauseSheet` rend le focus au bouton ⏸ en se fermant ; `InfoPanel` et `RememberPanel` passent `--color-focus` au blanc.

### Textes et style (`src/texts.ts`, `src/styles/global.css`) — socle fait (M0.3)
- Tous les textes de l'interface sont dans `texts.ts` (préparation de la traduction, F-048).
- Toutes les couleurs, tailles et espacements sont des variables CSS dans `global.css`. Le mode sombre redéfinit les couleurs sous `:root[data-theme='dark']` (avec `color-scheme: dark` pour les contrôles du navigateur) ; la taille du texte passe la taille de base de la page à 115 % ou 130 % (`data-text-size`), ce qui agrandit toutes les polices, écrites en rem (les espacements, en px, ne bougent pas). Style tiré du prototype Claude Design, direction 6 (voir DESIGN.md). Trois classes globales : `.visually-hidden` (texte pour les lecteurs d'écran), `.section-title` (petit titre de section en capitales sur filet, chaque écran règle ses marges) et `.text-button` (bouton ou lien `<Link>` en forme de lien souligné, `inline-flex` pour avoir 44 px de haut, chaque composant règle sa couleur et sa place). `global.css` est chargé **avant** les composants (`main.tsx`) : à force égale, le style propre d'un composant l'emporte sur la classe commune.
- `texts.ts` peut dépasser 300 lignes (exception notée dans CLAUDE.md, audit n°02) : c'est un dictionnaire sans logique, gardé en un seul fichier pour la traduction.

### Contrôles automatiques (`tools/check.mjs`, `tools/check-exam.mjs`, `tools/check-random.mjs`, `tools/check-history.mjs`, `tools/check-training.mjs`, `tools/check-review.mjs`, `tools/check-level.mjs`, `tools/check-progress.mjs`, `tools/check-exam-date.mjs`, `tools/check-signs.mjs`, `tools/check-sources.mjs`, `tools/check-report.mjs`, `tools/check-illustrations.mjs`, `tools/check-settings.mjs`, `tools/check-pwa.mjs`, `tools/check-accessibility.mjs`, `tools/check-legal.mjs`, `tools/check-texts.mjs`, `tools/pdf-text.mjs`) — M1.1 à M6.2, audit n°04
- **Rôle** : vérifier l'app après chaque modification, sans navigateur : `npm run check`. Se termine en erreur (code 1) si un contrôle échoue.
- **Contenu** : 1) logique d'examen (`check-exam.mjs`) : barème et verdict avec le corrigé de la Série 01, `correctExam`, `toggleAnswer`, les trois chronos (veille, navigation libre, fin par le temps), reprise et enregistrement abîmé ; examen aléatoire (`check-random.mjs`) : 10 tirages (40 questions différentes, 4 par thème, tous différents), réponses mélangées, tirage reproductible avec une graine, reprise ; historique (`check-history.mjs`) : heures de début et de fin, fiche d'examen en lettres de la banque, correction revue identique, meilleurs résultats (entraînements exclus) ; entraînement (`check-training.mjs`) : thèmes, tirage « jamais vues d'abord » sur les 10 thèmes, déroulé, juste / faux des questions déjà corrigées, reprise, fiche d'historique, liste des erreurs et tirage de révision ; répétition espacée (`check-review.mjs`) : calendrier complet d'une question, retour au début, sujets de séance ; test de niveau (`check-level.mjs`) : score par thème trié, conseil ; tableau de bord (`check-progress.mjs`) : examens de la courbe, jours de suite (passage à l'heure d'été compris), taux par thème et points faibles, indice « prêt », parcours guidé ; date d'examen (`check-exam-date.mjs`) : relecture et refus d'une donnée abîmée, date saisie (absente, passée) et lieu nettoyé, jours restants (heure d'été comprise), étapes du rythme ; lexique des panneaux (`check-signs.mjs`) : 30 panneaux, nom = la seule bonne réponse, image présente, nombre de panneaux par famille, recherche (accents, majuscules, plusieurs mots, nom de famille), familles dans l'ordre officiel et vitesses de 30 à 130 ; sources des corrections (`check-sources.mjs`) : nombre de questions par source, aucune question reliée à deux sources, cas limites écartés ; signalement d'erreur (`check-report.mjs`) : destinataire, objet et message décodés à l'identique, rien sans adresse ; images (`check-illustrations.mjs`) : 9 schémas et leur texte alternatif, 30 panneaux, aucun fichier d'image en trop ; réglages (`check-settings.mjs`) : choix enregistrés relus (valeur inconnue → choix par défaut), « Automatique » suit le système, script de `index.html` exécuté avec un faux navigateur et comparé à l'app dans 33 cas (dont stockage refusé), styles sombre et tailles présents dans `global.css` ; hors ligne et installation (`check-pwa.mjs`) : l'app est construite dans un dossier temporaire, en mode production, puis chaque fichier construit doit figurer dans la liste du service worker (sauf lui-même et les polices .woff), sans doublon, 39 images ; adresses servies sans réseau ; une mise à jour attend (pas de `clientsClaim`, `skipWaiting` seulement sur demande) ; manifest (nom, `fr`, plein écran) et taille réelle de chaque icône PNG ; dossier `/code-training/` pour la version construite et `npm run preview`, racine pour `npm run dev` (K-017), et toutes les adresses de la page sous ce dossier ; accessibilité (`check-accessibility.mjs`) : chaque fichier de `src/pages/` appelle `usePageTitle`, contour clavier blanc porté par la classe commune `.navy-panel` et utilisée par les deux panneaux bleus ; textes légaux (`check-legal.mjs`) : liens, typographie stricte, accès depuis Réglages, `noindex` ; typographie de l'interface (`check-texts.mjs`) : aucune espace ordinaire avant « : ; ! ? » ni dans les guillemets, sur les 386 textes de `texts` (fonctions appelées avec des nombres d'exemple) ; barre du haut du téléphone (`checkThemeColor`, dans `check-settings.mjs`). L'audit complet (axe-core, contours au clavier, contrastes) se fait dans le navigateur, à la main : axe-core est un outil de test, il n'est pas installé dans le projet ; 2) les 80 séries telles que l'app les affiche (`getDisplayedQuestion`) comparées au texte du PDF : énoncé, ordre des réponses et bonnes réponses des 3 200 questions, et conseil de fin de série des 80 séries.
- **Points d'attention** : le texte du PDF est relu par `pdf-text.mjs`, **indépendamment** de `parse.mjs` (on ne vérifie pas les données avec le code qui les a produites). Le code de l'app est chargé par Vite (`ssrLoadModule`), qui sait lire le TypeScript et les imports JSON. Nécessite `tools/out/pages.txt` (étape 1 du README). Vérifié : une réponse, une bonne réponse et un conseil de fin de série altérés dans une copie du texte sont bien détectés. `checkGuidePages` (M4.1) relit les pages 3 et 2 avec `readPdfPageLines` (lignes d'une page, sans en-tête ni pied) et les compare, espaces et retours à la ligne mis de côté, aux fiches et conseils de l'app ainsi qu'aux titres de `texts.ts` ; un mot changé ou une fiche manquante est détecté. `checkSourcesPage` (M4.3) fait de même avec la page 6 : sous-titre, les 9 sources (organisme • titre, adresse) et la note. `checkFrenchSpaces` (K-012) vérifie qu'aucun texte du cahier n'a d'espace ordinaire avant « ? ! : ; » ni dans les guillemets.

### Lexique des panneaux (`src/lib/signLexicon.ts`) — fait (M4.2)
- **Rôle** : `getSignEntries` construit les 30 panneaux du lexique à partir des questions à panneau (`getSignQuestions`) : image, nom (texte de la seule bonne réponse), explication du cahier, famille. `filterSigns(signs, query, familyName)` garde les panneaux dont le nom, l'explication ou le nom de famille contiennent tous les mots tapés (`normalizeForSearch` : minuscules, sans accents, apostrophes droites, tirets en espaces). `groupSignsByFamily` range par famille dans l'ordre `SIGN_FAMILIES`, sans les familles vides, et trie chaque famille par nom (nombres dans l'ordre : 30 avant 110 km/h).
- **Points d'attention** : le cahier ne donne pas les familles ; elles sont écrites à la main dans `FAMILY_OF_SIGN` (clé : identifiant de la question), avec en commentaire le code et l'article de l'IISR quand ils sont vérifiés. Un nouveau panneau sans famille fait échouer `getSignEntries` et `npm run check`. Les noms des familles sont dans `texts.ts` (`signs.families`), pas dans la logique.

### Sources des corrections (`src/lib/questionSources.ts`) — fait (M4.3)
- **Rôle** : `getQuestionSource(question)` renvoie la source officielle d'une question (une des 9 de `sources.json`) ou `null`. Chaque règle de `SOURCE_RULES` associe l'adresse d'une source à une expression régulière cherchée dans l'énoncé et les bonnes réponses (pas l'explication, qui cite parfois un sujet voisin) ; la première qui correspond l'emporte. `countMatchingRules` sert au contrôle « jamais deux sources ».
- **Points d'attention** : le cahier ne relie pas questions et sources ; les règles ont été écrites après lecture des pages sources et relecture des questions reliées (liste et questions écartées dans CONTENU.md). Une règle modifiée change les nombres attendus dans `tools/check-sources.mjs`. Les sources sont identifiées par leur adresse : si le cahier en change une, la règle doit suivre (le contrôle le signale).

### Signaler une erreur (`src/lib/errorReport.ts`) — prêt, caché, reporté en M7 (2026-12-10)
- **Rôle** : `buildReportHref(email, question, position, texts)` renvoie une adresse `mailto:` (destinataire, objet et message encodés avec `encodeURIComponent`) ou `null` sans adresse. Pas de serveur : l'utilisateur envoie l'e-mail depuis sa propre messagerie.
- **Points d'attention** : l'adresse de réception est la constante `REPORT_EMAIL` (`null` aujourd'hui : bouton caché). Elle sera visible par les personnes qui signalent une erreur ; à prévoir dans les mentions RGPD (M6). Les textes de l'e-mail sont dans `texts.ts` (`report`).

### Schémas des questions (`src/lib/illustrations.ts`) — fait (M4.5)
- **Rôle** : `ILLUSTRATED_QUESTION_IDS` liste les 9 questions illustrées ; `isIllustrated` et `illustrationPath` donnent le schéma (`public/images/schemas/Qxxxx.svg`). `QuestionIllustration` l'affiche sous le panneau éventuel, dans l'examen, l'entraînement et la correction, avec le texte alternatif de `texts.illustrations` (vérifié complet par TypeScript, `satisfies`).
- **Points d'attention** : les schémas ne passent pas par le champ `image` des questions (réservé aux panneaux du cahier, qui alimente le lexique) ; ils ne modifient donc pas `src/data/*.json`. Couleurs fixes dans les SVG (ils se lisent de la même façon en clair et en sombre). Un schéma ne doit jamais montrer la réponse : il s'affiche pendant l'examen.

### Réglages d'apparence (`src/lib/appearance.ts`, `index.html`) — fait (M5.1)
- **Rôle** : thème (`auto`, `light`, `dark`) et taille du texte (`normal`, `large`, `xlarge`) enregistrés dans le `localStorage` (clés `code-training.theme` et `code-training.text-size`) et montrés par deux attributs de `<html>` : `data-theme` (`light` ou `dark`, jamais `auto` : `resolveTheme` tranche avec le réglage du système) et `data-text-size`. `changeTheme` et `changeTextSize` enregistrent et appliquent ; `startAppearance` (appelée par `main.tsx`) applique au démarrage et, en mode automatique, suit le système s'il change pendant que l'app est ouverte (`matchMedia(...).addEventListener('change')`). Le chrono par défaut reste dans `timerPreference.ts`, partagé avec l'écran de départ d'un examen. `applyTheme` met aussi à jour la balise `<meta name="theme-color">` (couleur de la barre du haut du téléphone, app installée) avec `--color-background` lu dans `global.css` (audit n°04, BUG-01).
- **Points d'attention** : le script de `index.html` applique les mêmes réglages **avant** le premier affichage (sinon un éclair de fond clair en mode sombre) ; il reprend les clés et la règle d'`appearance.ts` en JavaScript simple. `checkIndexScript` l'exécute et le compare à l'app : modifier l'un sans l'autre fait échouer `npm run check`. Valeur inconnue ou stockage refusé : thème automatique, taille normale.

### App installable et hors ligne (`vite.config.ts`, `public/icons/`) — fait (M5.2)
- **Rôle** : `vite-plugin-pwa` produit, à chaque `npm run build`, la fiche d'identité de l'app (`manifest.webmanifest` : nom, français, plein écran, couleurs sable, icônes) et un service worker (`sw.js`, Workbox, stratégie `generateSW`) enregistré par `registerSW.js`. Au premier passage, il garde sur l'appareil tous les fichiers de l'app (63 : code avec les 500 questions, styles, polices woff2, 30 panneaux, 9 schémas, icônes) et sert ensuite toute adresse de l'app (`/examen/S12`…) avec `index.html`, même sans réseau. La progression (IndexedDB, `localStorage`) était déjà sur l'appareil.
- **Mises à jour** : `registerType: 'prompt'` sans bandeau (choix de l'utilisateur) : la nouvelle version se télécharge, puis attend que l'app soit fermée et rouverte ; les anciens fichiers sont effacés ensuite (`cleanupOutdatedCaches`). Jamais de rechargement pendant un examen.
- **Points d'attention** : seule la version construite a un service worker (rien avec `npm run dev`) ; il ne s'active que sur https ou `localhost`. Les extensions gardées sont listées dans `workbox.globPatterns` : un nouveau type de fichier (ex. `.webp`, `.jpg`) doit y être ajouté, sinon `npm run check` échoue. Icônes : modifier les SVG de `tools/icons/`, puis `swift tools/make_icons.swift`. Aide à l'installation : `texts.settings.install…`, affichée dans `SettingsPage`.

### Mise en ligne (`.github/workflows/deploy.yml`, `vite.config.ts`, `src/lib/publicUrl.ts`) — en ligne depuis le 2026-12-10 (M6.1)
- **Rôle** : l'app est servie par GitHub Pages dans un sous-dossier, `/code-training/` (nom du dépôt). `vite.config.ts` fixe donc `base: '/code-training/'` pour `npm run build` (et `/` pour `npm run dev`) : toutes les adresses produites par Vite (code, styles, polices, manifest, service worker) commencent par ce dossier. Dans l'app, `BrowserRouter basename={import.meta.env.BASE_URL}` fait de même pour les écrans, et `toPublicUrl` (`src/lib/publicUrl.ts`) pour les fichiers de `public/` cités dans le code (panneaux, schémas) et le lien vers `/sources`. Le manifest utilise `start_url: '.'` et des icônes en chemin relatif, valables quel que soit le dossier.
- **Déploiement** : `.github/workflows/deploy.yml`, tiré du modèle officiel de Vite (actions épinglées par leur empreinte SHA). À chaque envoi sur `main` : `npm ci`, `npm run build`, copie de `dist/index.html` en `dist/404.html`, puis publication de `dist/`. Relance manuelle possible (onglet Actions, « Run workflow »).
- **Points d'attention** : GitHub Pages ne connaît pas les adresses de l'app ; un lien direct (`/code-training/examen/S01`) ou un rechargement reçoit sa page 404, qui est une copie de l'app : l'écran s'ouvre quand même (code HTTP 404, sans effet pour l'utilisateur ; une fois le service worker installé, il sert l'app lui-même). Toute nouvelle image de `public/` citée dans le code passe par `toPublicUrl`, sinon elle manque en ligne alors qu'elle s'affiche avec `npm run dev`. Changer le nom du dépôt oblige à changer `PUBLISHED_BASE` dans `vite.config.ts`. `npm run check` vérifie que le manifest et les adresses de l'app construite sont sous ce dossier. Dans les réglages du dépôt, Pages doit avoir la source « GitHub Actions ».
- **Envoyer une modification** : `git push` sur `main` (auteur : adresse anonyme `…@users.noreply.github.com` de GitHub, réglée dans le dépôt local ; jamais l'adresse personnelle). L'outil `gh` (GitHub CLI) a servi à créer le dépôt et à activer Pages.
- **Avertissement connu** : à l'installation sur GitHub, npm signale `glob@11.1.0` obsolète ; il est tiré par `workbox-build` (vite-plugin-pwa), sert seulement à construire l'app et n'est pas dans l'app publiée.
- **Non publié** : `tools/out/` (texte complet du PDF, régénéré par `tools/`), `node_modules/`, `dist/`, `.claude/` (`.gitignore`). Le PDF du cahier (`../Ressources/`) est hors du dépôt.

### Textes légaux (`src/pages/LegalNoticePage.tsx`, `src/pages/PrivacyPage.tsx`, `src/components/LegalSections.tsx`, `src/lib/contact.ts`) — fait (M6.2)
- **Rôle** : écrans « Mentions légales » (`/mentions-legales`) et « Confidentialité » (`/confidentialite`), ouverts depuis la fin de Réglages (choix de l'utilisateur, 2026-12-10). Leur texte est dans `texts.legal` : une liste de parties (`LegalSection` : titre, paragraphes ou listes à puces, lien éventuel) affichée par `LegalSections`, qui ajoute la date de mise à jour et, si `CONTACT_EMAIL` est rempli, une partie « Contact ».
- **Choix de l'utilisateur (2026-12-10)** : éditeur présenté sous le nom de l'app, édition non professionnelle (la LCEN permet alors de ne publier que l'identité de l'hébergeur) ; adresse de contact fournie plus tard (`CONTACT_EMAIL`, partie cachée tant qu'elle vaut `null`) ; app cachée des moteurs de recherche (`<meta name="robots" content="noindex">` dans `index.html`, donc aussi dans `404.html`).
- **Points d'attention** : la politique de confidentialité décrit ce que l'app garde sur l'appareil ; tout nouvel enregistrement (clé `localStorage`, magasin IndexedDB), tout service extérieur (comptes en M6.3, mesure d'audience) ou tout passage à une activité payante (fin de l'anonymat) oblige à la mettre à jour, ainsi que la date `texts.legal.updated`. Hébergeur et collecte des adresses IP vérifiés sur docs.github.com le 2026-12-10. Liens : `https://…` dans un nouvel onglet, `/…` vers un écran de l'app (contrôlé par `check-legal.mjs`).

### Historique (`src/lib/attempt.ts`, `src/lib/history.ts`, `src/lib/useAttempts.ts`) — fait (M1.5)
- **Rôle** : garder chaque examen et chaque séance d'entraînement terminés sur l'appareil (F-015, F-026) et en tirer les badges des séries (F-016). Le champ `kind` (`exam` / `training`) les distingue ; badges et meilleur score ne comptent que les examens (`getExamAttempts`).
- **Enregistrement** : quand l'examen se termine, le moteur note l'heure de fin (`finishedAt`) ; `useExamSession` crée alors la fiche (`createAttempt`) et la range avec `saveAttempt` (idb-keyval, base `code-training`, rangement `attempts`, une fiche par examen sous son identifiant `S07-<heure de début>` : la réécrire ne crée pas de doublon).
- **Contenu d'une fiche** : examen, chrono, heures de début et de fin, score, réussi, et pour chaque question son identifiant de banque, l'ordre de ses réponses et les lettres cochées **en lettres de la banque** (`toBankKeys`). `getAttemptReview` refait les questions affichées et les lettres cochées (`fromBankKeys`) pour recalculer la correction avec `correctExam`, comme à la fin de l'examen.
- **Lecture** : `useAttempts` (liste des séries, Historique) et `loadAttempt` (examen revu) ; lecture asynchrone, les badges apparaissent un instant après la liste. Une fiche d'un format inconnu est ignorée ; si IndexedDB est refusé, l'app marche sans historique.
- **Tableau de bord** (M3.1, `progress.ts`) : `getScoreHistory` = les 20 derniers examens (entraînements exclus), du plus ancien au plus récent ; la courbe s'affiche à partir de `MIN_EXAMS_FOR_CHART` = 2 examens ; `getDayStreak(attempts, now)` = jours de suite avec au moins un examen ou une séance terminés, la série tenant si le dernier est aujourd'hui ou hier (jours calculés par `dates.ts`, partagé avec la répétition espacée). Rien n'est stocké.
- **Taux par thème** (M3.2, `themeRates.ts`) : `getThemeRates` compte toutes les réponses de l'historique par thème (examens et entraînements ; une réponse vide est fausse), `percent` arrondi à partir de 5 réponses (`null` avant) ; `getWeakThemeIds` = les 2 thèmes au taux exact le plus bas (aucun si moins de 2 thèmes ont un taux). Affichés par `ThemeRow` sur l'écran Thèmes.
- **Indice « prêt »** (M3.3, `readiness.ts`) : `getReadiness` renvoie `null` sans examen ; sinon `percent` = moyenne des 5 derniers examens ÷ 38, arrondie et plafonnée à 100, `qualifying` = séries différentes à 38/40 ou plus parmi les 10 derniers (meilleur résultat de chacune ; clé = `examId`, ou l'identifiant de l'examen pour un aléatoire, chaque tirage étant une série à part), `isReady` à partir de 3. Entraînements exclus, rien n'est stocké. Affiché par `ReadinessCard`.
- **Parcours guidé** (M3.5, `guidedPath.ts`) : `getPathProgress` = les 10 étapes (ordre de `THEME_IDS`), chacune faite si une fiche de l'historique porte son `themeId` (seules les séances par thème en ont un) ; `current` = première étape pas faite ; `isExamUnlocked` quand les étapes 1 à 7 sont faites (`EXAM_UNLOCK_STEP` = 8). Affichage sur l'Accueil : `GuidedPath` (lit l'historique avec `useAttempts`, taux du thème avec `getThemeRates`, carte `InfoPanel` + `TrainingLink`) → `PathRoad` (SVG de la route : largeur en %, hauteur en px, `preserveAspectRatio="none"` et `vector-effect: non-scaling-stroke` pour garder 36 px d'épaisseur ; arrêts en HTML dans une liste `<ol>` posée dessus ; marques `ThemeNumber` (ton `go` ajouté) et `QuestionNumber`). `WarningSign` (panneau triangulaire) est partagé avec la plaque de date d'examen.
- **Date d'examen** (M3.4, `examDate.ts`) : `{ date: 'AAAA-MM-JJ', place }` dans le `localStorage` (clé `code-training.exam-date`), relu par `parseExamDate` (jour existant) ; `cleanExamDate` nettoie le lieu (sans espaces autour, ≤ 60 caractères), et la carte affiche la date nettoyée sans la relire (si le stockage est refusé, elle reste visible pendant la visite) ; `getDateError(date, today)` refuse une date absente, inexistante ou passée (`'missing'`, `'past'`) ; `getDaysUntil` compte les jours du calendrier (arrondi, pour les jours de 23 ou 25 h) ; `getRevisionPhase` donne l'étape : `longTerm` (> 30 j), `month` (8-30), `lastWeek` (2-7), `eve` (1), `today` (0), `past`. Affichage sur l'Accueil : `ExamDateCard` (état, focus rendu au bouton après le formulaire) → `ExamDatePlate` (plaque jaune) ou `ExamDateForm` (champs date et lieu, erreurs écrites). `Button` accepte `type="submit"` pour envoyer un formulaire.
- **Écrans** : `HistoryPage` (`HistoryStats` : examens passés, dernier et meilleur score, jours de suite ; `ReadinessCard` : indice « prêt pour l'examen » ; `ScoreChart` : courbe SVG faite main dans `ScoreChartPlot`, abscisses en %, ordonnées en pixels, examen choisi au toucher ou aux flèches, la liste dessous servant d'équivalent en tableau ; `HistoryItem` avec `AttemptOutcomePill` : étiquette « Entraînement » pour une séance), `AttemptPage` (réutilise `ResultScreen` ou `TrainingResultScreen`, puis `CorrectionScreen`, avec sortie vers l'historique), `SeriesBadge` sur la liste des séries ; `Pill` pour les pastilles.

### Entraînement, révisions et test de niveau (`src/lib/trainingSession.ts`, `trainingTopic.ts`, `trainingDraw.ts`, `savedTraining.ts`, `useTrainingSession.ts`, `spacedReview.ts`, `levelTest.ts`) — fait (M2.1 à M2.4)
- **Rôle** : séances de 20 questions sur un thème avec correction immédiate (F-011) et pause (F-050) ; révision des questions ratées (F-012) ; répétition espacée (F-013) ; test de niveau (F-014).
- **Test de niveau** (`levelTest.ts`) : sujet `test-niveau`, tiré avec `drawRandomExam` (4 par thème) et joué comme un entraînement. `getThemeScores` donne le score de chaque thème, du plus faible au plus fort (tri stable : à égalité, ordre de l'épreuve) ; `getRecommendedTheme` = le plus faible, ou `null` si tout est juste. Affichage : `LevelTestSummary`, dans le bilan (`TrainingResultScreen` accepte un contenu en plus) et dans le bilan revu depuis l'historique ; `LevelTestCard` sur l'Accueil.
- **Sujet** (`trainingTopic.ts`) : `TrainingTopic` = un thème (`secours`…), `erreurs`, `a-revoir` ou `test-niveau`. Il sert d'adresse, est gardé avec la séance en cours et donne l'identifiant dans l'historique (`theme-secours`, `erreurs`, `a-revoir` ou `test-niveau` ; `themeId` = `null` sauf pour un thème). `getAttemptTopic` le retrouve depuis une fiche d'historique (titre de la ligne).
- **Liste des erreurs** (`getMistakeIds`, `attempt.ts`) : pour chaque question de la banque, la **dernière** réponse enregistrée (fiches triées par heure de fin, tous modes) ; fausse ou vide → à revoir. Rien n'est stocké à part : la liste est recalculée depuis l'historique. `drawReview` en tire 20 au plus, au hasard.
- **Répétition espacée** (`spacedReview.ts`, méthode des boîtes de Leitner) : `getReviewSchedule` rejoue toutes les réponses de l'historique dans l'ordre et donne, pour chaque question ratée au moins une fois, le nombre de réussites depuis le dernier échec et le début du jour du prochain rappel (`REVIEW_INTERVALS_DAYS` = 1, 3, 7, 15, 30 jours après la 1re… 5e réussite ; après la 6e, maîtrisée : `null`). Un échec remet à zéro ; une réussite avant la date est ignorée. `getDueReviewIds(attempts, now)` = questions réussies au moins une fois dont la date est arrivée (les ratées sont dans « Mes erreurs », les deux listes ne se recoupent pas). Dates en jours du calendrier, à l'heure de l'appareil.
- **Tirage** (`drawTraining`) : les questions du thème jamais répondues (dans tout l'historique, examens compris, `getAnsweredIds`) passent en premier, mélangées, puis les déjà vues ; on garde 20, on les mélange et on mélange l'ordre des réponses (`shuffle.ts`, partagé avec l'examen aléatoire). Chaque thème a au moins 27 questions.
- **Déroulé** (`trainingReducer`, sans chrono) : étapes `question` → « Vérifier » (`check`, refusé sans réponse) → `feedback` (réponse figée et corrigée) → `next` → … → `result` (heure de fin notée) ⇄ `correction` ; `restart` reprend les mêmes questions à zéro. `getCheckedResults` donne juste / faux des questions déjà corrigées (segments de la barre du haut, compteur « 5 bonnes sur 7 »).
- **Reprise** : `useTrainingSession` enregistre l'avancement dans le `localStorage` à chaque changement (`savedTraining.ts`, format version 2 : sujet (`topic`), questions, étape, question, réponses, heure de début ; une seule séance à la fois, indépendante de l'examen en cours) et l'efface à la fin ; `parseSavedTraining` vérifie chaque champ. À la fin, la séance est rangée dans l'historique (`kind: 'training'`, identifiant `theme-secours-<heure de début>`, `isPassed` toujours faux).
- **Écrans** : `ThemesPage` (`CurrentTrainingCard`, deux `ReviewCard` — « Mes erreurs » et « À revoir aujourd'hui », affichées seulement s'il y a à revoir —, une `ThemeRow` par thème avec `ThemeNumber`, taux et point faible ; chaque lien de séance est un `TrainingLink`, qui demande confirmation avant de remplacer une séance en cours et se présente en bouton vert sauf si on lui donne un style) → `TrainingPage` (lit le sujet dans l'adresse ; `MessageScreen` s'il est inconnu) → `TrainingLauncher`, **avec une clé par sujet** pour repartir à neuf quand on passe d'une séance à une autre (K-007) (reprend la séance enregistrée du sujet ; si une séance d'**un autre sujet** est en cours — arrivée par le geste retour ou l'adresse —, `TrainingConflictScreen` demande avant de la remplacer (K-009) ; sinon lit l'historique et tire ; `MessageScreen` pour « Aucune erreur à revoir » ou « Rien à revoir aujourd'hui ») → `TrainingSession` (ce qui dépend du sujet — en-tête, message de révision vide, relance, sortie, message de pause — est dans `components/trainingTopicDisplay.ts` : un fichier d'aide d'affichage, pas un composant, gardé dans `components/` parce qu'il choisit des textes et dépend d'un type de composant ; la logique de `lib/` ne dépend pas de l'affichage) → `TrainingQuestionScreen` (`TrainingTopBar` avec segments juste / faux, `TrainingHeading`, `AnswerOptionList` puis `CorrectionOptionList`, `RememberPanel`), `PauseSheet` (`<dialog>` du navigateur), `TrainingResultScreen`, `CorrectionScreen`.

### À venir
- **Progression par question** (M2, M3) : calculée à partir des fiches de l'historique (réponses par identifiant de banque) ; révisions ; plus tard synchronisation.

## Interactions entre modules
```mermaid
flowchart LR
  PDF[PDF du cahier] --> EX[extract_pdf.swift]
  EX --> PAGES[tools/out/pages.txt]
  PAGES --> PARSE[parse.mjs + themes.mjs]
  PARSE --> DATA[src/data/*.json]
  DATA --> CROP[crop_signs.swift]
  PDF --> CROP
  CROP --> IMG[public/images/panneaux]
  IMG --> PARSE
  DATA --> APP[Application React]
  IMG --> APP
  APP <--> IDB[(IndexedDB : progression)]
  APP <-.-> SUPA[(Supabase, reporté en M7)]
```

## Flux de données
1. **Contenu (au moment du développement)** : PDF → `extract_pdf.swift` → `parse.mjs` → `crop_signs.swift` → `parse.mjs` (pour relier les images). Les JSON et images sont intégrés à l'app au build.
2. **Examen (dans l'app)** : l'utilisateur choisit une série → l'app lit `series.json` (liste de `{ id, order }`) → pour chaque question, elle affiche la question de `questions.json` avec les réponses dans l'ordre `order` → les réponses données sont enregistrées dans IndexedDB → score et correction calculés à partir de `answers`.
3. **Plus tard** : la progression locale est envoyée vers Supabase quand l'utilisateur a un compte.

### Modèle de données du contenu
```ts
// src/data/questions.json : tableau de Question
type Question = {
  id: string;              // "Q0001" … "Q0500", stable
  statement: string;       // énoncé
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[]; // ordre de la banque
  answers: ('A' | 'B' | 'C' | 'D')[];  // bonnes réponses, en clés de la banque
  explanation: string;
  theme: ThemeId;          // 'circulation' | 'conducteur' | 'route' | 'usagers' | 'notions'
                           // | 'secours' | 'vehicule' | 'mecanique' | 'securite' | 'environnement'
  needsImage: 'panneau' | null;
  image: string | null;    // ex. "/images/panneaux/Q0002.png"
  pdf: { page: number; top?: number; bottom?: number }; // emplacement dans le PDF (utilisé par crop_signs.swift)
};

// src/data/series.json : tableau de Serie
type Serie = {
  id: string;              // "S01" … "S80"
  no: number;
  conseil: string | null;  // conseil de fin de série
  questions: { id: string; order: ('A'|'B'|'C'|'D')[] }[]; // 40 entrées
  // order[i] = clé de la banque affichée en position i (A, B, C, D)
};
```
Exemple : `order: ["C","A","D","B"]` signifie qu'en position A on affiche l'option C de la banque, etc. Les bonnes réponses à afficher se retrouvent avec `order.indexOf(cléBanque)`.

### Modèle de données de la progression
- **Examen ou séance terminés** (`Attempt`, fait en M1.5, étendu en M2.1, `src/lib/attempt.ts`) : `version`, `id` (examen + heure de début), `kind` (`exam` ou `training`), `examId` (`S07`, `aleatoire` ou `theme-secours`), `seriesNo`, `themeId` (séance d'entraînement ; `null` pour un examen), `timerMode`, `startedAt`, `finishedAt`, `score`, `total`, `isPassed`, et `answers` : pour chaque question `{ id, order, selectedKeys, isCorrect }` (lettres cochées en lettres de la banque). Le temps passé par question n'est pas gardé. Une fiche enregistrée avant M2.1 (sans `kind` ni `themeId`) est lue comme un examen.
- **Planning de révision** (fait en M2.3) : pas stocké. Il est recalculé depuis les fiches de l'historique (`getReviewSchedule`) : réussites de suite et prochaine date par question. Ainsi il ne peut pas se désaccorder de l'historique, et la future synchronisation (M6) n'aura que l'historique à transférer.
- **Réglages** : chrono par défaut, thème clair/sombre, taille du texte, date d'examen.

## Configuration et environnements
- Régénérer les données (depuis `App/`) :
  ```
  swift tools/extract_pdf.swift ../Ressources/Code_Training_80_examens_corriges.pdf tools/out/pages.txt
  node tools/parse.mjs
  swift tools/crop_signs.swift ../Ressources/Code_Training_80_examens_corriges.pdf src/data/questions.json public/images/panneaux
  node tools/parse.mjs
  ```
- Les scripts Swift ne fonctionnent que sur macOS.
- Lancer l'app en développement : `npm run dev` (adresse locale et adresse Wi-Fi affichées dans le terminal ; pas de mode hors ligne). Construire la version en ligne : `npm run build` (dossier `dist/`, avec `sw.js` et `manifest.webmanifest`) ; l'essayer : `npm run preview` (http://localhost:4173/code-training/). Le service worker ne s'active que sur https ou `localhost` : pas sur l'adresse Wi-Fi en http. Contrôles : `npm run lint`, `npm run format`, `npm run check`.
- La taille du fichier JavaScript (≈ 720 Ko, ≈ 150 Ko compressé) vient surtout des 500 questions embarquées pour le hors-ligne ; le seuil d'alerte de Vite est relevé à 900 Ko dans `vite.config.ts`.
- Variables d'environnement : aucune (Supabase reporté en M7).

## Décisions techniques
| Date | Décision | Raison | Alternatives écartées |
|---|---|---|---|
| 2026-12-09 | React + TypeScript + Vite | Beaucoup d'écrans et d'états (chrono, réponses, historique) ; écosystème large | HTML/JS sans framework (moins structuré quand l'app grandit), Next.js (serveur inutile en V1) |
| 2026-12-09 | Contenu en JSON intégré à l'app | Simple, gratuit, fonctionne hors ligne ; back-office plus tard | Base de données en ligne dès la V1 |
| 2026-12-09 | Progression dans IndexedDB, compte facultatif | Utilisable sans inscription ; synchronisation ajoutée en M6 | Compte obligatoire |
| 2026-12-09 | Extraction avec PDFKit, lignes triées par position | Rien à installer sur macOS ; le texte brut de PDFKit mélange parfois l'ordre des lignes | poppler/pdftotext (non installé), texte brut de PDFKit |
| 2026-12-09 | Banque de questions dédoublonnée + séries qui la référencent | 3 200 questions du cahier = 500 questions uniques ; la progression se suit par question | Stocker 80 × 40 questions copiées |
| 2026-12-09 | Images des panneaux découpées du PDF, PNG transparents ×4 | Contenu de l'auteur, identique au cahier, prêt pour le mode sombre | Panneaux SVG de Wikimedia Commons |
| 2026-12-09 | React Router 8 en mode « déclaratif » (`BrowserRouter`, `Routes`) | Le plus simple à lire ; pas besoin de chargement de données côté routeur | Mode « data » (`createBrowserRouter`) |
| 2026-12-09 | Styles en CSS simple : variables globales + un fichier `.module.css` par composant | Lisible, sans bibliothèque ; couleurs remplaçables en un seul endroit | Tailwind, bibliothèque de composants |
| 2026-12-09 | oxlint (fourni par le modèle Vite) + Prettier | Contrôles rapides et mise en forme homogène | ESLint |
| 2026-12-09 | Déroulé de l'examen dans un « reducer » pur (`useReducer` + `examReducer`), l'heure étant passée en paramètre | Logique vérifiable sans écran ; composants simples | État éparpillé dans plusieurs `useState` |
| 2026-12-09 | Chrono calculé depuis une heure limite, pas décompté seconde par seconde | Fidèle à l'examen même si le téléphone se met en veille ; pas de dérive | Compteur décrémenté chaque seconde |
| 2026-12-09 | Examen en cours enregistré dans le `localStorage` (pas IndexedDB) | Enregistrement immédiat et simple, même si l'onglet est fermé juste après une réponse ; une seule petite donnée | IndexedDB (gardé pour l'historique, M1.5) ; bloquer le geste retour (`useBlocker`, absent du mode déclaratif) |
| 2026-12-09 | Thèmes déduits par mots-clés + ajustements | Le PDF ne donne pas le thème ; la contrainte « 4 par thème et par série » a guidé les ajustements | Classement manuel des 500 questions |
| 2026-12-10 | Thème sombre choisi par un attribut `data-theme` posé sur `<html>` (script dans `index.html` puis `appearance.ts`), au lieu de la seule requête média « préférence du système » | Permet de forcer Clair ou Sombre ; une seule copie des couleurs sombres dans `global.css` ; pas d'éclair clair au démarrage | Garder la requête média et dupliquer les couleurs sombres pour le choix forcé |
| 2026-12-10 | Hors ligne par `vite-plugin-pwa` (Workbox, `generateSW`), tous les fichiers gardés dès la première visite, mise à jour au prochain lancement | Un examen doit marcher en mode avion, panneaux et schémas compris (1,8 Mo en tout) ; aucune interruption pendant un examen | Service worker écrit à la main (plus long, plus risqué) ; garder les images seulement après leur 1re vue (une image jamais vue manquerait en mode avion) ; mise à jour immédiate (rechargement possible en plein examen) |
| 2026-12-10 | Hébergement GitHub Pages, dépôt public, adresse gratuite `<compte>.github.io/code-training/`, mise en ligne automatique par GitHub Actions (choix de l'utilisateur) | Gratuit, https inclus (nécessaire au mode hors ligne), tout au même endroit que le code ; un nom de domaine pourra s'ajouter plus tard | Vercel ou Netlify (gratuits aussi, un compte de plus) ; dépôt privé (Pages payant) ; envoi manuel du dossier `dist/` |
| 2026-12-10 | App cachée des moteurs de recherche par une balise `noindex` dans `index.html` (choix de l'utilisateur) | Nom de l'app encore provisoire ; réversible en retirant une ligne | Fichier `robots.txt` (empêcherait de lire la balise, la page pourrait quand même être listée sans contenu) ; app visible tout de suite |
| 2026-12-10 | Liens directs sur GitHub Pages par une copie `404.html` de l'app | Méthode la plus simple, sans code de redirection ; React Router ouvre ensuite le bon écran | Script de redirection (« spa-github-pages ») ; adresses avec `#` (`HashRouter`, adresses moins lisibles) |
| 2026-12-10 | Icônes PNG produites par un script Swift (AppKit lit le SVG) | Comme `crop_signs.swift` : rien à installer sur macOS | `@vite-pwa/assets-generator` (bibliothèque de plus) |

## À préciser
- Bibliothèque de graphiques (M3).
- Service de comptes (M6.3).
