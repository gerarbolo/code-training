# Base de connaissances — bugs rencontrés

Dernière mise à jour : 2026-12-10

## Index
| ID | Titre | Module | Date |
|---|---|---|---|
| K-001 | Texte du PDF dans le désordre avec PDFKit | Extraction | 2026-12-09 |
| K-002 | Mots-clés de thème qui attrapent d'autres mots (« abs » dans « absence ») | Extraction | 2026-12-09 |
| K-003 | Thèmes : la répartition « 4 par série » n'est pas reproductible exactement | Extraction | 2026-12-09 |
| K-004 | `parse.mjs` écrivait les données même avec des anomalies | Extraction | 2026-12-09 |
| K-005 | Correction : « Erreurs (0) » affichait une liste vide | Écrans d'examen | 2026-12-09 |
| K-006 | Le geste « retour » ou le rechargement faisait perdre l'examen en cours | Moteur d'examen | 2026-12-09 |
| K-007 | Passer d'une séance à une autre gardait l'ancienne séance (fausse ligne dans l'historique) | Entraînement | 2026-12-09 |
| K-008 | Sur-titres en capitales affichés en 13 px au lieu de 16 px | Style | 2026-12-09 |
| K-009 | Une séance en pause était remplacée sans avertissement (geste « retour », adresse tapée) | Entraînement | 2026-12-09 |
| K-010 | Barre d'onglets coupée (« Historiq ») et page qui défile de côté sur un écran de 320 px | Style | 2026-12-10 |
| K-011 | Codes `\u0300` d'une expression régulière remplacés par des caractères invisibles | Outillage | 2026-12-10 |
| K-012 | « ? » seul au début d'une ligne (« Que faire / ? ») dans les questions | Extraction | 2026-12-10 |
| K-013 | Bouton « Suivante » coupé au bord de l'écran avec le texte agrandi (examen 30 min) ; mesure de débordement trompeuse | Écrans d'examen, outillage de test | 2026-12-10 |
| K-014 | Contrôle hors ligne : « 0 fichier gardé » alors que la construction normale en garde 63 | Outillage de test | 2026-12-10 |
| K-015 | Après la pause (Échap ou « Reprendre »), le focus clavier est perdu | Entraînement | 2026-12-10 |
| K-016 | Contour clavier invisible sur les boutons des panneaux bleus (mode clair) ; mesure du focus trompeuse | Style, outillage de test | 2026-12-10 |
| K-017 | `npm run preview` : page blanche après le passage au dossier `/code-training/` | Configuration (Vite), mise en ligne | 2026-12-10 |
| K-018 | Mise en ligne : « No artifacts named "github-pages" were found » à l'étape « Publier », par intermittence | Mise en ligne (GitHub Actions) | 2026-12-10 |
| K-019 | Bouton « Abandonner » de l'entraînement en cours affiché en petit bouton gris (13 px, 21 px de haut) | Style | 2026-12-10 |
| K-020 | Double appui sur « Vérifier » : la correction de la question est sautée | Entraînement | 2026-12-10 |

---

### K-001 — Texte du PDF dans le désordre avec PDFKit
**Date** : 2026-12-09 · **Module** : Extraction (`tools/extract_pdf.swift`) · **Mots-clés** : PDFKit, page.string, ordre des lignes, corrigé, explication tronquée

**Symptômes**
- Avec `page.string`, certaines explications commencent par la fin de la phrase. Exemple, Série 80, corrigé 14 : `14. Réponse : C | peuvent imposer moins.` puis, sur la ligne suivante, `Un disque blanc bordé de rouge impose une vitesse maximale de 130 km/h. Les conditions`.
- Parfois, la fin d'une explication est rattachée à la question suivante (Série 80, corrigés 29 et 30 : « seuil. » passé de la 30 à la 29).
- Les options d'une question peuvent apparaître ailleurs sur la page (Série 63, question 16).

**Causes**
- PDFKit restitue les blocs de texte dans l'ordre où ils sont stockés dans le PDF, pas dans l'ordre visuel. Quand une ligne est découpée en deux morceaux (« 14. Réponse : C | » et le début de l'explication), le second morceau peut être restitué après la ligne suivante.

**Remèdes**
- `tools/extract_pdf.swift` utilise `selection.selectionsByLine()` et trie les lignes par position : de haut en bas, puis de gauche à droite (deux morceaux à moins de 2 pt de hauteur sont sur la même ligne). `parse.mjs` fusionne ensuite les morceaux d'une même ligne.
- Vérification faite : sur 9 600 contrôles contre le texte brut, toutes les différences restantes viennent du texte brut ; les explications concernées contiennent exactement les mêmes mots.

---

### K-002 — Mots-clés de thème qui attrapent d'autres mots
**Date** : 2026-12-09 · **Module** : Extraction (`tools/themes.mjs`) · **Mots-clés** : expression régulière, thème, mécanique, faux positif

**Symptômes**
- Le thème « Mécanique et équipements » comptait 72 questions au lieu d'environ 40, avec des questions sans rapport (respect des règles, absence de signal…).

**Causes**
- Les motifs `abs` et `esp` (pour ABS et ESP) trouvaient aussi « **abs**ence » et « r**esp**ect ».

**Remèdes**
- Motifs limités aux mots entiers : `\babs\b`, `\besp\b`. Pour tout nouveau sigle court, utiliser `\b…\b`.

---

### K-003 — Thèmes : la répartition « 4 par série » n'est pas reproductible exactement
**Date** : 2026-12-09 · **Module** : Extraction (`tools/themes.mjs`) · **Mots-clés** : thèmes, classement, 4 par thème, route, conducteur, distance

**Symptômes**
- Le cahier annonce 4 questions par thème dans chaque série, mais le thème n'est écrit nulle part. Avec le classement par mots-clés, 49 séries sur 80 respectent exactement cette répartition.
- 8 thèmes sur 10 sont exacts partout ; « La route » a 4 à 6 questions par série et « Le conducteur » 2 à 4.

**Causes**
- Les séries ont été composées à partir de « familles » de questions (calculs de distance, contrôle technique, pneus, alcoolémie…). La famille « distance parcourue » semble répartie entre ces deux thèmes dans le classement d'origine, sans indice dans le texte pour savoir lesquelles.

**Remèdes**
- Recherche automatique (temporaire, hors projet) de la répartition qui déplace le moins de questions : les ajustements cohérents ont été appliqués dans `OVERRIDES` (`tools/themes.mjs`), avec un commentaire par question.
- Toutes les questions de distance restent dans « La route ». Un classement exact demande le fichier source du cahier (question ouverte dans FONCTIONNALITES.md).

---

### K-004 — `parse.mjs` écrivait les données même avec des anomalies
**Date** : 2026-12-09 · **Module** : Extraction (`tools/parse.mjs`) · **Mots-clés** : anomalies, rapport.md, thème inconnu, écran blanc, code de sortie, AUDIT_01 BUG-03

**Symptômes**
- Constaté pendant l'audit n°01, sans incident réel : le script affichait « … N anomalies … » mais se terminait normalement et remplaçait `src/data/*.json`.
- Conséquence possible : question au thème vide dans l'app (`theme: "inconnu"`), ou écran blanc pendant un examen si une série référence une question absente (`getDisplayedQuestion` lève une erreur).

**Causes**
- La seule protection était de penser à lire `tools/out/rapport.md` après chaque régénération.

**Remèdes**
- `tools/parse.mjs`, section « 6. Écriture » : s'il y a des anomalies ou des questions non classées, `src/data/` n'est **pas** réécrit (l'app garde les dernières données correctes), le rapport l'indique en tête, et le script se termine en erreur (code de sortie 1, message « ERREUR : données NON écrites… »).
- Vérifié : données actuelles → code 0 et `src/data/` strictement identique ; copie du texte du PDF privée d'une ligne de corrigé → 160 anomalies, code 1, aucune donnée écrite.

---

### K-005 — Correction : « Erreurs (0) » affichait une liste vide
**Date** : 2026-12-09 · **Module** : Écrans d'examen (`src/components/CorrectionScreen.tsx`) · **Mots-clés** : filtre, Erreurs (0), Toutes, 40/40, liste vide, AUDIT_01 BUG-02

**Symptômes**
- Après un examen à 40/40, l'écran de correction s'ouvrait bien sur « Toutes (40) », mais toucher « Erreurs (0) » affichait une liste vide, sans explication.

**Causes**
- Les deux pastilles de filtre étaient toujours affichées, même sans erreur.

**Remèdes**
- Les pastilles ne s'affichent que s'il y a au moins une erreur ; sinon le titre « Aucune erreur » et les 40 questions suffisent.
- Vérifié dans le navigateur : examen parfait → 0 pastille, 40 cartes ; examen à 3 erreurs → 2 pastilles, 3 puis 40 cartes.

---

### K-006 — Le geste « retour » ou le rechargement faisait perdre l'examen en cours
**Date** : 2026-12-09 · **Module** : Moteur d'examen (`src/lib/savedExam.ts`, `src/pages/ExamPage.tsx`) · **Mots-clés** : retour, back, glissement, rechargement, F5, examen perdu, reprise, useBlocker, AUDIT_01 BUG-01

**Symptômes**
- Pendant un examen, le bouton « retour » d'Android, le glissement « retour » de l'iPhone, la flèche retour du navigateur ou un rechargement de la page quittaient l'examen sans prévenir ; en revenant sur la série, tout repartait de la question 1.

**Causes**
- L'examen n'existait qu'en mémoire, dans l'écran. Seul le bouton ✕ demandait une confirmation. Bloquer la navigation avec React Router (`useBlocker`) n'est pas possible dans le mode « déclaratif » choisi.

**Remèdes**
- L'examen en cours est enregistré sur l'appareil à chaque changement (`localStorage`, `src/lib/savedExam.ts`). Rouvrir la série le reprend directement (`ExamPage`), et une carte « Examen en cours » (Reprendre / Abandonner) apparaît sur l'Accueil et la liste des séries (F-009, M1.2).
- Vérifié dans le navigateur : liste → Série 07 → question 3 → retour : la carte affiche « Question 3 sur 40 » ; « avancer » ou « Reprendre » revient à la question 3. Rechargement en 30 min : même question, temps conservé.

### K-007 — Passer d'une séance à une autre gardait l'ancienne séance (fausse ligne dans l'historique)
**Date** : 2026-12-09 · **Module** : Entraînement (`src/pages/TrainingPage.tsx`, `src/components/TrainingLauncher.tsx`) · **Mots-clés** : React Router, même route, paramètre, état conservé, key, remise à zéro, test de niveau, « M'entraîner sur ce thème », historique faux

**Symptômes**
- Au bilan du test de niveau, « M'entraîner sur ce thème » changeait l'adresse (`/entrainement/secours`) mais l'écran restait sur le bilan du test.
- L'historique gagnait une fausse ligne « Entraînement · Premiers secours » à 36/40 : une copie du test sous le nom du thème.

**Causes**
- `/entrainement/test-niveau` et `/entrainement/secours` affichent la même page (`TrainingPage`) avec un paramètre différent : React Router garde la page à l'écran et ne remet pas son état à zéro. La séance du test restait en mémoire avec le nouveau sujet, et l'enregistrement dans l'historique (qui dépend du sujet) se relançait sous le nom du thème.
- Avant M2.4, aucun lien n'allait directement d'une séance à une autre : le bug ne se voyait pas.

**Remèdes**
- `TrainingPage` lit seulement l'adresse ; la préparation de la séance est dans `TrainingLauncher`, affiché avec `key={topic}` : un autre sujet crée un composant neuf (manière prévue par React de remettre un état à zéro).
- Vérifié dans le navigateur : bilan du test → « M'entraîner sur ce thème » → « Question 1 sur 20 » de Premiers secours ; l'historique ne contient que le test.
- À retenir : toute page dont l'état dépend d'un paramètre d'adresse doit être remise à zéro quand ce paramètre change (clé par paramètre).

### K-008 — Sur-titres en capitales affichés en 13 px au lieu de 16 px
**Date** : 2026-12-09 · **Module** : Style (fichiers `.module.css`) · **Mots-clés** : taille de texte, 13 px, 0.8125rem, sur-titre, eyebrow, capitales, accessibilité, prototype

**Symptômes**
- Mesuré dans le navigateur : « CHRONO » (écran « Prêt ? »), « ENTRAÎNEMENT · THÈME 6 », « ENTRAÎNEMENT EN COURS », titre de la liste de l'Historique, « CONSEIL DE LA SÉRIE » en 13 px, alors que CLAUDE.md impose 16 px minimum et que DESIGN.md prévoit 16 px pour les sur-titres.

**Causes**
- La taille du prototype (13 px, `0.8125rem`) avait été reprise telle quelle dans six fichiers de style, de M1.2 à M2.1 ; aucun contrôle ne mesurait les tailles affichées.

**Remèdes**
- `font-size: 1rem` (16 px) dans `InfoPanel`, `TimerChoice`, `TrainingHeading`, `ResultScreen`, `HistoryPage` et `LevelTestSummary` (commentaire « 16 px, minimum du projet »).
- Vérifié : relevé automatique de tous les textes affichés sous 16 px sur l'Accueil, « Prêt ? », une question, la pause, le bilan du test, l'écran Thèmes avec cartes et l'Historique : aucun.
- À retenir : ne pas reprendre les tailles du prototype sans les comparer au minimum de 16 px ; refaire le relevé des tailles quand un écran est ajouté.

### K-009 — Une séance en pause était remplacée sans avertissement (geste « retour », adresse tapée)
**Date** : 2026-12-09 · **Module** : Entraînement (`src/components/TrainingLauncher.tsx`) · **Mots-clés** : séance en cours, une seule à la fois, geste retour, history.back, adresse, confirmation, TrainingLink, perte de données, audit n°02 BUG-01

**Symptômes**
- Une séance « Premiers secours » mise en pause, puis deux fois « retour » sur le téléphone jusqu'à `/entrainement/route` : une nouvelle séance « La route » démarrait, et « Premiers secours » disparaissait (carte « Entraînement en cours » remplacée), sans aucune question.
- Les boutons de l'app, eux, demandaient bien « Une séance est en cours (…). Continuer ? ».

**Causes**
- La confirmation n'existait que dans `TrainingLink`, au moment du toucher. Arrivé sur une adresse de séance par un autre chemin (geste retour, adresse tapée, favori), `TrainingLauncher` ne trouvait pas de séance enregistrée *pour ce sujet*, en tirait une nouvelle, et `useTrainingSession` l'enregistrait aussitôt à la place de l'autre (une seule séance gardée à la fois).
- Trouvé à la lecture du code pendant l'audit n°02 (l'examen, lui, était protégé par l'écran « Prêt ? »).

**Remèdes**
- `TrainingLauncher` vérifie d'abord s'il y a une séance en cours sur **un autre sujet** ; si oui, il affiche `TrainingConflictScreen` (« Une séance est déjà en cours » : « Reprendre la séance en cours » ou « Commencer la nouvelle séance ») avant tout tirage.
- Vérifié dans le navigateur, clair et sombre : adresse tapée → écran de choix, séance gardée ; « Reprendre » → question 3 sur 20 de la bonne séance ; retour arrière → de nouveau l'écran de choix ; « Commencer la nouvelle séance » → question 1 sur 20, seule la nouvelle est gardée.
- À retenir : une règle « une seule à la fois » doit être vérifiée là où la séance est créée, pas seulement sur les boutons qui y mènent.

### K-010 — Barre d'onglets coupée (« Historiq ») et page qui défile de côté sur un écran de 320 px
**Date** : 2026-12-10 · **Module** : Style (`src/components/Layout.module.css`) · **Mots-clés** : onglets, barre de navigation, 320 px, petit écran, iPhone SE, zoom, défilement horizontal, débordement, reflow, WCAG 1.4.10, audit n°03 BUG-01

**Symptômes**
- Sur un écran de 320 px de large : le dernier onglet s'affiche « Historiq », coupé au bord, et **toutes** les pages qui ont les onglets défilent un peu de côté.
- Mesuré dans le navigateur : l'onglet Historique finissait à 340 px sur un écran de 320 px. Même effet sur un écran de 360 px agrandi à 110 %.

**Causes**
- Les 4 onglets étaient posés côte à côte avec un espace fixe de 24 px, sans possibilité de rétrécir ni de passer à la ligne : il leur fallait environ 295 px, plus les marges de la page (2 × 24 px).
- Présent depuis l'ajout du 4ᵉ onglet (M1.5) ; vu seulement pendant l'audit n°03, car les essais se faisaient à 390 px de large.

**Remèdes**
- Sous 368 px de large (`@media (max-width: 23rem)`), les onglets se répartissent la largeur (`justify-content: space-between`, 8 px au moins entre eux) ; en dernier recours (écran de 280 px), un onglet passe à la ligne au lieu de faire défiler la page.
- Vérifié à 280, 320, 360 et 390 px : plus aucun défilement de côté, « Historique » entier ; à 390 px, rendu inchangé.
- À retenir : essayer aussi chaque écran à 320 px de large (minimum d'accessibilité), pas seulement au format téléphone habituel de 390 px.

### K-011 — Codes `\u0300` d'une expression régulière remplacés par des caractères invisibles
**Date** : 2026-12-10 · **Module** : Outillage (écriture de fichiers par Claude), `src/lib/signLexicon.ts` · **Mots-clés** : unicode, \u0300, \u036f, accents, NFD, caractère invisible, regex, contre-essai, sed

**Symptômes**
- Un contre-essai (retirer avec `sed` la ligne qui enlève les accents) ne changeait rien au fichier : `grep u0300` ne trouvait pas la ligne, alors que la recherche sans accents fonctionnait.
- `cat -v` montrait des octets illisibles entre les crochets de l'expression régulière au lieu de `\u0300-\u036f`.

**Causes**
- En écrivant le fichier, les codes `\u0300`, `\u036f`, `\u2018` et `\u2019` ont été convertis en caractères réels. Les accents combinants (U+0300 à U+036F) sont invisibles à l'écran : le code marchait, mais il était illisible et impossible à retrouver par une recherche.

**Remèdes**
- Codes remis sous forme lisible (`/[\u0300-\u036f]/g`) avec un commentaire ; recherche dans `src/` et `tools/` : aucun autre accent combinant caché.
- À retenir : après avoir écrit du code avec des codes `\uXXXX`, vérifier avec `grep -n 'u0300'` (ou `cat -v`) qu'ils sont bien restés écrits en toutes lettres.

### K-012 — « ? » seul au début d'une ligne (« Que faire / ? ») dans les questions
**Date** : 2026-12-10 · **Module** : Extraction (`tools/parse.mjs`) · **Mots-clés** : espace insécable, typographie française, point d'interrogation, deux-points, guillemets, retour à la ligne, nbsp, \u00a0

**Symptômes**
- Sur un écran étroit, le « ? » d'un énoncé (« Que faire ? ») ou le « : » d'une explication passe seul au début de la ligne suivante.
- Mesuré : 283 questions sur 500 concernées, ainsi que des conseils de série, des Repères et la note des sources.

**Causes**
- En français, on met une espace avant « ? ! : ; » et dans les guillemets. Le texte lu dans le PDF contient une espace **ordinaire**, où le navigateur a le droit de couper la ligne.

**Remèdes**
- `tools/parse.mjs` (`frenchSpaces`, appelée par `tidy`, `parseSections` et `parseSources`) remplace ces espaces par des espaces insécables (`\u00a0`) ; données régénérées avec `node tools/parse.mjs` : seules les espaces changent (292 dans questions.json, 8 dans series.json, 11 dans reperes.json, 1 dans sources.json), identifiants inchangés, 0 anomalie.
- Contrôle `checkFrenchSpaces` dans `tools/check.mjs` : aucun texte du cahier affiché avec une espace ordinaire à ces endroits. Les comparaisons au PDF ignorent toutes les espaces (`\s` en JavaScript compte l'espace insécable), elles restent justes.
- Reste à faire (proposé) : les textes de l'interface (`src/texts.ts`) ont le même défaut dans environ 70 phrases.

### K-013 — Bouton « Suivante » coupé au bord de l'écran avec le texte agrandi (examen 30 min) ; mesure de débordement trompeuse
**Date** : 2026-12-10 · **Module** : Écrans d'examen (`src/components/QuestionScreen.module.css`), outillage de test (Chrome sans fenêtre) · **Mots-clés** : Précédente, Suivante, taille du texte, 115 %, 130 %, 320 px, 360 px, débordement, défilement horizontal, innerWidth, clientWidth, scrollWidth, grid 1fr, min-content, M5.1

**Symptômes**
- Examen avec le chrono « 30 min au total », taille du texte « Grande » ou « Très grande » (Réglages) : « SUIVANTE » sort de l'écran à droite et la page défile de côté. Mesuré : 28 px coupés (Grande) et 56 px (Très grande) à 320 px de large, 16 px (Très grande) à 360 px ; rien à 390 px et plus.
- Déjà en taille normale à 320 px, « Suivante » mordait sur la marge de droite (bord à 319 px au lieu de 296 px).
- Piège du test : la mesure `document.documentElement.scrollWidth - innerWidth` affichait 0 alors que la capture d'écran montrait « SUIVAN » coupé.

**Causes**
- Les deux boutons étaient imposés en deux colonnes égales (`grid-template-columns: 1fr 1fr`). Une colonne `1fr` ne descend pas sous la largeur de son mot le plus long : « SUIVANTE » en capitales espacées plus 2 × 24 px de marge intérieure dépassait la moitié d'un écran étroit, et le texte agrandi aggravait l'écart.
- Sur un téléphone simulé (Chrome, `mobile: true`), `innerWidth` s'agrandit quand la page déborde : la mesure comparait donc la page à elle-même et donnait toujours 0. Les « aucun débordement » mesurés ainsi aux étapes précédentes n'étaient pas des preuves.

**Remèdes**
- `QuestionScreen.module.css` : `.navigation` en `flex` avec `flex-wrap: wrap`, chaque bouton `flex: 1 1 0` et marge intérieure réduite à 16 px (`.navigation > button`) : côte à côte quand ils tiennent, l'un sous l'autre sinon.
- Vérifié à 320, 360, 390 et 414 px dans les 3 tailles : boutons toujours dans la marge ; côte à côte partout sauf à 320 px (Grande, Très grande) et 360 px (Très grande), où ils passent l'un sous l'autre.
- Mesure corrigée : `scrollWidth - clientWidth` (`clientWidth` = largeur réelle de l'écran). Tous les écrans principaux remesurés ainsi à 320 px dans les 3 tailles (Accueil, Séries, Thèmes, Historique, Repères, Panneaux, Sources, Réglages, départ et question d'examen, question d'entraînement) : aucun autre débordement.
- À retenir : mesurer le débordement avec `clientWidth`, jamais `innerWidth`, et regarder aussi la capture d'écran.

### K-014 — Contrôle hors ligne : « 0 fichier gardé » alors que la construction normale en garde 63
**Date** : 2026-12-10 · **Module** : Outillage (`tools/check-pwa.mjs`) · **Mots-clés** : service worker, sw.js, Workbox, precache, mode développement, NODE_ENV, build, ssrLoadModule, M5.2

**Symptômes**
- `npm run check` : « ÉCHEC hors ligne : les 0 fichiers de l’app sont gardés », suivi de « pas gardé hors ligne : index.html », alors que `npm run build` affichait « precache 63 entries » et que le `dist/sw.js` contenait bien `{url:"index.html",revision:…}`.

**Causes**
- `tools/check.mjs` lance d'abord Vite en mode développement (pour charger le code de l'app). La construction faite ensuite par `check-pwa.mjs` héritait de ce mode : le service worker était alors écrit en clair, avec `"url": "index.html"` (guillemets et espaces), et l'expression régulière, écrite pour la version compactée, ne trouvait rien.

**Remèdes**
- `buildApp` impose `mode: 'production'` ; l'expression régulière tolère les deux écritures (`/"?url"?:\s*"([^"]+)",\s*"?revision"?:/g`). Contre-essais faits : retirer `png` des fichiers gardés, passer en `autoUpdate`, fausser la taille d'une icône → chaque fois `ÉCHEC`.
- À retenir : dans un contrôle qui construit l'app, toujours préciser le mode, et vérifier qu'un compte à 0 n'est pas un problème de lecture.

### K-015 — Après la pause (Échap ou « Reprendre »), le focus clavier est perdu
**Date** : 2026-12-10 · **Module** : Entraînement (`src/components/PauseSheet.tsx`) · **Mots-clés** : dialog, showModal, focus, restauration du focus, Échap, lecteur d'écran, clavier, document.body, M5.3

**Symptômes**
- Séance d'entraînement : bouton ⏸ au clavier, puis Échap ou « Reprendre la séance » : la fenêtre se ferme mais `document.activeElement` est `BODY` ; la touche Tab repart du haut de la page et un lecteur d'écran ne sait plus où il est.

**Causes**
- La fenêtre (`<dialog>` ouvert par `showModal()`) est **retirée de la page** par React quand la pause se termine, sans être fermée par `close()`. Le navigateur ne rend le focus à l'élément d'origine que lors d'un `close()`.

**Remèdes**
- `PauseSheet` retient l'élément qui avait le focus à l'ouverture (`useState(() => document.activeElement)`, lu une seule fois) et lui rend le focus dans le nettoyage de son effet, une fois la fenêtre retirée (la page n'est plus inerte).
- Vérifié au clavier : après Échap comme après « Reprendre », le focus est sur « Mettre la séance en pause ».
- À retenir : un `<dialog>` affiché ou non par React doit rendre le focus lui-même à sa fermeture.

### K-016 — Contour clavier invisible sur les boutons des panneaux bleus (mode clair) ; mesure du focus trompeuse
**Date** : 2026-12-10 · **Module** : Style (`InfoPanel.module.css`, `RememberPanel.module.css`), outillage de test · **Mots-clés** : focus-visible, outline, contour, --color-focus, panneau bleu, contraste 3:1, WCAG 2.4.7, 1.4.11, axe-core, Tab, M5.3

**Symptômes**
- Au clavier, en mode clair : aucun contour visible sur « Commencer le test », « C'est parti », « Commencer » (examen aléatoire), « Réviser » et le lien de source de « À retenir ». Contraste mesuré : 1:1.
- Piège du test : en donnant le focus par programme (`element.focus()`), le contour semblait absent sur **tous** les écrans ; avec de vraies pressions sur Tab, seuls ces 5 boutons posaient problème.

**Causes**
- Le contour clavier utilise `--color-focus`, bleu nuit en mode clair : la même couleur que le fond des panneaux `InfoPanel` et `RememberPanel`. En mode sombre, il est ciel et restait visible.
- Un focus donné par programme n'active pas toujours `:focus-visible` (le navigateur ne le considère pas comme un focus clavier), d'où la fausse alerte générale.

**Remèdes**
- Dans ces deux panneaux, `--color-focus: var(--color-panel-text)` (blanc) : le contour devient blanc pour tout ce qu'ils contiennent. Contrôle `checkPanelFocus` (`tools/check-accessibility.mjs`).
- Vérifié : 0 contour sous 3:1 sur 19 écrans, dans les deux thèmes.
- À retenir : mesurer le contour de focus avec de vraies pressions sur Tab (CDP `Input.dispatchKeyEvent`) ; tout nouveau panneau à fond bleu nuit qui contient un bouton ou un lien doit reprendre cette ligne.

### K-017 — `npm run preview` : page blanche après le passage au dossier `/code-training/`
**Date** : 2026-12-10 · **Module** : Configuration (`vite.config.ts`), mise en ligne · **Mots-clés** : base, isPreview, preview, GitHub Pages, sous-dossier, page blanche, text/html, M6.1

**Symptômes**
- `npm run preview` annonce `http://localhost:4173/` (sans `/code-training/`) ; la page reste blanche, sans mode hors ligne.
- Les fichiers demandés sous `/code-training/` (ex. `/code-training/sw.js`, un panneau `.png`) reviennent avec le code 200 mais en `text/html` : c'est la page d'accueil renvoyée à la place.

**Causes**
- La version construite cherche tous ses fichiers sous `/code-training/` (dossier de GitHub Pages), mais `vite.config.ts` n'appliquait ce dossier qu'à `npm run build` (`command === 'build'`). Pour Vite, la prévisualisation est une commande `serve` (avec `isPreview` à vrai) : elle servait donc `dist/` à la racine.

**Remèdes**
- `base: command === 'build' || isPreview ? PUBLISHED_BASE : '/'` dans `vite.config.ts` : la prévisualisation sert `http://localhost:4173/code-training/`, comme en ligne ; `npm run dev` reste à la racine.
- Contrôle `checkPublishedBase` (`tools/check-pwa.mjs`) : compare le dossier des trois commandes ; il échoue avec l'ancienne règle (vérifié).
- Vérifié dans le navigateur : lien direct, 30 panneaux, navigation, service worker puis hors ligne, sur la prévisualisation.

### K-018 — Mise en ligne : « No artifacts named "github-pages" were found » à l'étape « Publier », par intermittence
**Date** : 2026-12-10 · **Module** : Mise en ligne (`.github/workflows/deploy.yml`) · **Mots-clés** : GitHub Actions, deploy-pages, upload-pages-artifact, artifact, Found 0 artifact(s), intermittent, needs, M6.1

**Symptômes**
- Onglet Actions : toutes les étapes réussissent, y compris « Envoyer le site », sauf « Publier » : `Found 0 artifact(s)` puis `Error: No artifacts named "github-pages" were found for this workflow run`. Le site envoyé apparaît pourtant dans le résumé de l'exécution.
- Par intermittence : 3 échecs le 2026-12-10 (deux fois sur le même envoi, puis réussite à la 3e relance ; un autre envoi a réussi du premier coup). GitHub annonçait « tout fonctionne ».
- Le site en ligne reste sur la version précédente.

**Causes**
- Probable (signalements d'utilisateurs, sans réponse officielle de GitHub : actions/deploy-pages, tickets #451 et #458) : quand l'envoi et la publication se suivent dans la même tâche, la publication cherche le site une fraction de seconde après l'envoi, avant que GitHub l'ait enregistré.

**Remèdes**
- Recette découpée en deux tâches (`build` : construire et envoyer ; `deploy` : publier, avec `needs: build`), comme le modèle officiel de GitHub `pages/nextjs.yml` (actions/starter-workflows). Les personnes touchées disent que cela règle le problème.
- Si l'erreur revient malgré tout : relancer depuis l'onglet Actions (« Re-run all jobs »).

### K-019 — Bouton « Abandonner » de l'entraînement en cours affiché en petit bouton gris (13 px, 21 px de haut)
**Date** : 2026-12-10 · **Module** : Style (`CurrentTrainingCard`) · **Mots-clés** : text-button, Abandonner, bouton par défaut, Arial 13 px, cible 44 px, audit n°05 BUG-01

**Symptômes**
- Écran Thèmes, carte « Entraînement en cours » : « Abandonner » apparaît comme un bouton gris du navigateur (texte blanc 13 px en Arial, 21 px de haut), au lieu du lien souligné de la carte « Examen en cours ».

**Causes**
- L'audit n°03 a déplacé le style des boutons-liens dans la classe commune `.text-button` (`global.css`) et ne l'a ajoutée qu'à `CurrentExamCard`. `CurrentTrainingCard`, qui emprunte le même fichier de style, n'avait plus que la couleur ; `global.css` ne remet pas à zéro le style des `<button>`.

**Remèdes**
- `className={`text-button ${styles.abandon}`}` dans `CurrentTrainingCard.tsx`, comme `CurrentExamCard.tsx`.
- Vérifié dans le navigateur, en clair et en sombre : souligné, 16 px, 44 px de haut, fond transparent.
- À retenir : quand un style devient une classe commune, chercher tous les fichiers qui empruntaient l'ancien style (ici, l'import de `CurrentExamCard.module.css`). Les deux cartes « en cours » restent presque des copies (audit n°05, DUP-02).

### K-020 — Double appui sur « Vérifier » : la correction de la question est sautée
**Date** : 2026-12-10 · **Module** : Entraînement (`trainingSession.ts`) · **Mots-clés** : double appui, double clic, Vérifier, Question suivante, même place, correction sautée, NEXT_DELAY_MS, audit n°05 BUG-02

**Symptômes**
- En entraînement, deux appuis rapides sur « Vérifier » (150 à 250 ms d'écart, essayé dans le navigateur) passent directement à la question suivante : la correction et « À retenir » de la question ne s'affichent jamais. La réponse est bien comptée dans le bilan.

**Causes**
- « Question suivante » remplace « Vérifier » exactement au même endroit : React réutilise le même bouton, et le second appui déclenche « Question suivante ». En examen, le même geste est sans effet : « Valider » est inactif tant que rien n'est coché.

**Remèdes**
- `trainingReducer` note l'heure de « Vérifier » (`checkedAt`) et ignore « Question suivante » pendant `NEXT_DELAY_MS` = 500 ms. Une séance reprise n'attend pas (`checkedAt` à null).
- Contrôle `checkNextDelay` (`tools/check-training.mjs`) ; il échoue sans le délai (contre-essai fait).
- Vérifié dans le navigateur : double appui à 150 ms, la correction reste affichée ; un appui normal ensuite passe à la question suivante.

