# Audit de code n°05

- **Date** : 2026-12-10
- **Milestone** : après M6 (voir Docs/MILESTONES.md). M0 à M6 sont terminées, M7 est reportée. Cet audit, demandé par l'utilisateur, fait le tour complet de l'app après l'application du plan de l'audit n°04.
- **Périmètre** :
  - tout `src/` (logique, composants, écrans, styles) ;
  - `tools/check*.mjs`, `index.html`, `vite.config.ts`, `package.json`, `.github/workflows/deploy.yml`.

  Exclus : `node_modules/`, `dist/`, `src/data/*.json` (générés, vérifiés par `npm run check`), `tools/out/`. Les points `tools/` de l'audit n°01 (`parse.mjs`) sont suivis mais pas relus.
- **Méthode** : j'ai lu moi-même la logique (`src/lib/`) ; trois relectures parallèles ont couvert les composants et écrans, les styles, puis les contrôles et la configuration. Chaque constat ci-dessous a été revérifié à la lecture, et les bugs principaux ont été essayés dans le navigateur (Chrome sans fenêtre, largeur 390 px).
- **Audit précédent** : [AUDIT_04.md](AUDIT_04.md)

> Rapport en lecture seule : aucun fichier de code n'a été modifié pendant cet audit.

## Synthèse

| Catégorie | 🔴 Critique | 🟠 Important | 🟡 Mineur |
|---|---|---|---|
| Bugs | 0 | 1 | 6 |
| Code mort | 0 | 0 | 2 |
| Code dupliqué | 0 | 0 | 4 |
| Commentaires | 0 | 0 | 2 |
| Clarté | 0 | 0 | 1 |
| Taille | 0 | 0 | 1 |
| Factorisation | 0 | 0 | 2 |
| **Total** | **0** | **1** | **18** |

**État général** : l'app est saine. Les règles de l'examen sont tenues par la logique elle-même, et non seulement par l'affichage :
- pas de retour en arrière en mode 20 s ;
- validation à 0 s ;
- correction seulement à la fin ;
- barème « tout juste ou rien » ;
- chrono calculé depuis une heure limite, donc juste même après une mise en veille.

Les sauvegardes relues sont vérifiées champ par champ, et une mise à jour de l'app ne peut pas interrompre un examen.

Trois bugs visibles ont été trouvés et confirmés dans le navigateur :
- le bouton « Abandonner » d'un entraînement en cours a perdu son style ;
- un double appui rapide sur « Vérifier » fait sauter la correction de la question ;
- le « meilleur score » affiche 0 quand aucun examen n'a été passé.

Le reste relève du rangement :
- styles recopiés, dont un cadre bleu oublié par le nettoyage n°04 ;
- commentaires périmés ;
- polices inutiles gardées sur le téléphone ;
- contrôles automatiques à compléter.

## Mesures

`measure.py` et `duplicates.py` ont été lancés, puis leurs résultats vérifiés à la lecture. `npm run build` passe sans avertissement, `npm run lint` est propre et `npm run check` affiche « Tous les contrôles sont bons ». `npm audit` ne trouve aucune faille ; deux mises à jour mineures sont disponibles (`react-router` 8.5.4, `@types/node`).

| Indicateur | Valeur | Audit précédent |
|---|---|---|
| Fichiers source | 207 | 204 |
| Lignes de code | 12 548 (lignes vides comprises) | 12 324 |
| Fichiers > 1000 lignes | 0 | 0 |
| Fonctions > 50 lignes | 20 réelles, toutes des composants d'affichage (le plus long : `SettingsPage`, 83 lignes, écran couvert par l'exception des 200 lignes). Le script compte aussi par erreur l'objet `texts` et la petite fonction `familyName` | 20 |
| Fonctions > 100 lignes | 0 | 0 |
| Blocs dupliqués | 7 signalés par le script, tous en CSS ; plus des doublons « déguisés » trouvés à la lecture (DUP-01 à DUP-04) | 9 |

### Fichiers les plus longs
| Fichier | Lignes | Taux de commentaires |
|---|---|---|
| `src/texts.ts` | 792 au total (639 de code), plafond 1000 | 17,8 % |
| `tools/parse.mjs` | 308 de code, inchangé depuis M0 | 18,2 % |
| `tools/check.mjs` | 267 de code | 18,4 % |
| `tools/check-training.mjs` | 242 | 8,7 % |
| `src/lib/examSession.ts` | 202 au total | 30,5 % |

## Suivi de l'audit précédent

| Constat | État | Commentaire |
|---|---|---|
| AUDIT_04 BUG-01 (barre du téléphone en mode sombre) | ✅ Corrigé | Vérifié sur le téléphone Android de l'utilisateur le 2026-12-10 |
| AUDIT_04 MORT-01, DUP-01, COM-01, CLA-01 | ✅ Corrigés | Vérifié à la lecture |
| AUDIT_04 DUP-02 (cadre bleu nuit commun) | ⚠️ Incomplet | `InfoPanel` et `RememberPanel` utilisent la classe commune, mais le panneau de la fenêtre de pause en garde une copie (voir DUP-01) |
| AUDIT_04 CLA-01 (espaces insécables) | ✅ Corrigé dans `texts.ts`, ⏳ trois restes dans les composants | Ponctuation écrite directement dans trois composants, que le contrôle ne voit pas (voir CLA-01) |
| AUDIT_04 TAI-01 (`texts.ts`) | ⏳ Suivi | 792 lignes (786 au n°04) ; à revoir vers 900 |
| AUDIT_04 FAC-01 | ✅ Tranché | M4.4 reportée en M7 |
| AUDIT_01, points `tools/` | ⏳ Toujours présents | Comme prévu, à traiter à la prochaine modification de l'extraction |

## Suite donnée

- **2026-12-10** : lot 1 appliqué à la demande de l'utilisateur (BUG-01 à BUG-07 ; BUG-06 : liseré blanc choisi par l'utilisateur). Détail et vérifications dans Docs/MILESTONES.md (fin de M6), K-019 et K-020 dans Docs/KNOWLEDGES.md. Lots 2, 3, 5 et 6 en attente.

## Constats

### 1. Bugs

#### BUG-01 🟠 Le bouton « Abandonner » de l'entraînement en cours a perdu son style — avéré, vu dans le navigateur
- **Où** : `src/components/CurrentTrainingCard.tsx:36`
- **Problème** :
  - L'audit n°03 a regroupé le style des boutons-liens dans la classe commune `.text-button`. La carte « Examen en cours » l'a reçue, mais pas la carte « Entraînement en cours », qui emprunte pourtant le même fichier de style.
  - Résultat, sur l'écran Thèmes quand une séance est en pause : un petit bouton gris du navigateur, texte de 13 px en Arial, 21 px de haut.
  - Les règles de l'app demandent 16 px de texte et 44 px de zone à toucher. Le bouton est aussi difficile à viser avec le pouce.
- **Recommandation** : ajouter `text-button` à sa classe, comme dans `CurrentExamCard.tsx:38`. Voir aussi DUP-02, qui explique comment l'oubli a pu passer.

#### BUG-02 🟡 Un double appui rapide sur « Vérifier » saute la correction de la question — avéré, essayé dans le navigateur
- **Où** : `src/components/TrainingQuestionScreen.tsx:86-96`, `src/lib/trainingSession.ts:91-92`
- **Problème** :
  - En entraînement, « Question suivante » remplace « Vérifier » exactement au même endroit.
  - Essayé : deux appuis espacés de 150 ms ou 250 ms (le rythme d'un double appui involontaire) passent directement à la question suivante. La correction et l'encadré « À retenir » de la question n'apparaissent jamais. À 80 ms, rien ne se passe.
  - La réponse est bien comptée dans le bilan, mais la correction immédiate, qui fait l'intérêt de l'entraînement, est perdue pour cette question.
  - En examen, le même geste est sans danger :
    - en mode 20 s, « Valider » est inactif sur la question suivante tant que rien n'est coché ;
    - en mode 30 min, on peut revenir en arrière.
- **Recommandation** : ignorer « Question suivante » pendant un court instant (environ 0,5 s) après « Vérifier ». Le plus simple et vérifiable : noter l'heure de « Vérifier » dans l'état de la séance, et faire refuser par `trainingReducer` une action `next` trop proche. Ajouter le contrôle correspondant dans `tools/check-training.mjs`.

#### BUG-03 🟡 La progression n'est pas protégée contre un nettoyage automatique de Chrome — probable, conséquence grave mais rare
- **Où** : `src/main.tsx` (aucun appel à `navigator.storage.persist()` dans l'app)
- **Problème** :
  - L'historique (IndexedDB) est la seule copie de la progression : pas de compte, pas d'export.
  - Par défaut, Chrome range ces données dans la catégorie « au mieux ». Si le téléphone manque de place, il peut les effacer, en commençant par les sites les moins utilisés ([web.dev, Storage for the web](https://web.dev/articles/storage-for-the-web)).
  - Une app installée sur l'écran d'accueil peut obtenir la protection automatiquement ([web.dev, Offline data](https://web.dev/learn/pwa/offline-data)). Non vérifié sur le téléphone de l'utilisateur, et cette page est ancienne.
- **Recommandation** : au démarrage, demander la protection avec `navigator.storage.persist()`.
  - C'est une ligne, sans fenêtre de confirmation sur Chrome.
  - Une fois accordée, Chrome ne l'efface plus de lui-même ; l'utilisateur garde la main (vider les données de Chrome efface toujours tout).
  - On peut afficher le résultat dans Réglages, pour le vérifier sur le téléphone.

#### BUG-04 🟡 « Meilleur score : 0 » quand aucun examen n'a été passé — avéré (lecture du code)
- **Où** : `src/components/HistoryStats.tsx:35`, `src/lib/attempt.ts:131`
- **Problème** : avec seulement des entraînements dans l'historique, les cases affichent « Examens : 0 », « Dernier score : – » et « Meilleur score : 0 ». Ce 0 se lit comme un vrai score.
- **Recommandation** : `getBestScore` renvoie `null` sans examen, et la case affiche « – », comme « Dernier score ».

#### BUG-05 🟡 Lecteur d'écran : deux petits manques — probable
- **Où** : `src/components/MessageScreen.tsx:16` ; `src/components/ExamDateForm.module.css:35`
- **Problème** :
  - Les écrans de message (« Aucune erreur à revoir », séance en conflit…) ne placent pas le focus sur leur titre, contrairement à tous les autres écrans plein écran : le lecteur d'écran n'annonce rien.
  - La croix « ✕ » du message d'erreur de la date est ajoutée par le style (`content`) : la plupart des lecteurs d'écran la lisent (« signe de multiplication »).
- **Recommandation** :
  - `useFocusOnChange()` et `tabIndex={-1}` sur le titre de `MessageScreen` ;
  - pour la croix, `content: '✕ ' / ''` (texte de remplacement vide).

#### BUG-06 🟡 Mode sombre : deux détails visuels à trancher — vu pour le premier, calculé pour le second
- **Où** : `src/components/Button.module.css:27` et `src/components/ButtonLink.module.css:20` ; `src/components/PauseSheet.module.css:24-27`
- **Problème** :
  - Le liseré des boutons verts (« Reprendre », « C'est parti ») utilise la couleur des cartes : blanc en clair, mais gris foncé en sombre. DESIGN.md parle d'un « liseré blanc ». Dans un panneau bleu en mode sombre, il est presque invisible (vu sur la capture de l'écran Thèmes).
  - Le voile derrière la fenêtre de pause est l'anthracite à 72 %. En mode sombre, il est plus clair que le fond de l'écran : il éclaircit la question au lieu de l'assombrir. C'est un calcul, je ne l'ai pas regardé à l'écran.
- **Recommandation** : c'est un choix de style, à vous de trancher. Soit un liseré blanc dans les deux modes (`--color-sign-surface`, déjà utilisé pour l'encadré du résultat), soit le gris actuel, en mettant DESIGN.md à jour. Pour le voile, une variable `--color-scrim` (noir à environ 60 % en sombre).

#### BUG-07 🟡 Un examen repris tient à une relecture du stockage à chaque affichage — fragilité, aucun déclencheur aujourd'hui
- **Où** : `src/pages/ExamPage.tsx:52-59`
- **Problème** :
  - Pour un examen repris après une fermeture, l'écran relit l'enregistrement à chaque affichage. Cet enregistrement est effacé à la fin de l'examen.
  - Si l'écran était redessiné après la fin, le résultat serait remplacé par l'écran « Prêt ? ».
  - Essayé : examen repris après rechargement, terminé, résultat puis correction. Tout s'affiche bien aujourd'hui, car rien ne redessine cet écran. C'est un piège pour une modification future.
- **Recommandation** : relire l'examen à reprendre une seule fois, à l'ouverture de l'écran (`useState(() => loadCurrentExam())`), comme le fait déjà `TrainingLauncher` (leçon de K-009).

### 2. Code mort

#### MORT-01 🟡 Valeurs par défaut que personne n'utilise
- **Où** : `src/components/PauseSheet.tsx:26` (`message`), `src/components/TrainingResultScreen.tsx:32-34` (`exitTo`, `exitLabel`, `newSessionLabel`)
- **Problème** : tous les appels fournissent déjà ces valeurs, à partir de `getTopicExit` (`trainingTopicDisplay.ts`). Les valeurs par défaut en font une deuxième copie, qui peut vieillir sans que personne ne le voie.
- **Recommandation** : rendre ces propriétés obligatoires et retirer les valeurs par défaut.

#### MORT-02 🟡 88 Ko de polices jamais affichées, gardées sur le téléphone
- **Où** : `src/styles/global.css:9-13`
- **Problème** :
  - Les imports `@fontsource/...` complets ajoutent les alphabets « latin étendu » (66 Ko) et « vietnamien » (22 Ko), à côté du latin utilisé (76 Ko).
  - Le navigateur ne les affiche jamais : d'après la relecture, aucun caractère des textes ni du cahier n'en a besoin.
  - Mais le service worker les télécharge et les garde pour le hors ligne : plus de la moitié du poids des polices pour rien.
- **Recommandation** : importer seulement les fichiers `latin-400.css`, `latin-600.css`… (ils existent pour les deux polices). Avant, vérifier par un script que tous les caractères des JSON et de `texts.ts` sont bien dans le jeu latin.

### 3. Code dupliqué

#### DUP-01 🟡 La fenêtre de pause garde sa propre copie du cadre bleu nuit
- **Où** : `src/components/PauseSheet.module.css:29-44` ; `tools/check-accessibility.mjs:36`
- **Problème** :
  - Les règles `.panel` et `.inner` recopient `.navy-panel` et `.navy-panel-inner`. Le nettoyage de l'audit n°04 (DUP-02) ne les a pas vues : le panneau de pause n'a donc pas le contour clavier blanc garanti par la classe commune.
  - Le contrôle `checkPanelFocus` cherche le texte `navy-panel`, que `navy-panel-inner` seul suffit à satisfaire.
- **Recommandation** : utiliser les classes communes dans `PauseSheet`, l'ajouter au contrôle, et faire chercher au contrôle la classe exacte.

#### DUP-02 🟡 Les deux cartes « en cours » sont presque des copies
- **Où** : `src/components/CurrentExamCard.tsx`, `src/components/CurrentTrainingCard.tsx`
- **Problème** : même lecture de l'enregistrement, même confirmation, même effacement, même panneau avec un bouton vert et un bouton « Abandonner ». C'est justement cette recopie qui a laissé passer BUG-01.
- **Recommandation** : au minimum un petit composant commun `AbandonButton` (texte de confirmation, action) qui porte la bonne classe. Une seule carte `InProgressCard` est possible, mais pas nécessaire.

#### DUP-03 🟡 Les cartes de choix (Réglages, chrono) recopient le style des réponses
- **Où** : `src/components/AnswerOption.module.css:4-58`, `src/components/ChoiceCards.module.css:22-79`
- **Problème** : une trentaine de lignes identiques : carte, cadre intérieur, coche, état « cochée », contour clavier. L'en-tête de `ChoiceCards` le dit lui-même : « même style que les réponses ».
- **Recommandation** : des classes communes `.choice-card` et `.choice-card-inner` dans `global.css`, sur le modèle de `.navy-panel`.

#### DUP-04 🟡 Petits styles répétés
- **Où** :
  - le grand score des deux écrans de résultat (`ResultScreen` et `TrainingResultScreen`, mêmes balises et même CSS) ;
  - les en-têtes de question (`QuestionHeading.module.css` et `TrainingHeading.module.css`, qui ne diffèrent que par une couleur) ;
  - le sur-titre en capitales (800, espacement 0,1 em), écrit 5 fois ;
  - la plaque jaune, écrite 5 fois.
- **Problème** : chaque copie est courte. Le sur-titre est le plus sensible : c'est lui qui était passé à 13 px (K-008).
- **Recommandation** : facultatif. En priorité une classe commune `.eyebrow` pour le sur-titre ; le reste peut rester tel quel.

### 4. Commentaires

#### COM-01 🟡 Commentaires périmés ou qui en disent trop
- **Où** :
  - `src/components/ExamSession.tsx:3` : « le résultat sera gardé dans l'historique en M1.5 » (c'est fait depuis M1.5) ;
  - `src/components/InfoPanel.tsx:3` : cite 2 usages, il y en a 7 ;
  - `src/components/ScoreChart.tsx:1` : courbe « en tête de l'historique » (elle est en troisième position) ;
  - `src/components/ResultScreen.tsx:27` et `ResultStats.tsx:8` : « sans réponse » décrit comme « temps écoulé », alors qu'en mode 30 min ce sont aussi les questions laissées vides ;
  - `src/components/trainingTopicDisplay.ts:2-3` : ligne trop longue et « y ramène » ambigu ;
  - `src/App.tsx:3` : phrase maladroite ;
  - `tools/check.mjs:147` : le message « conformes au PDF » promet plus que le contrôle. Il compare le début de chaque énoncé et de chaque réponse, pas les explications ni le nombre de réponses.
- **Recommandation** : reprendre ces phrases. Pour `check.mjs`, reformuler le message, ou ajouter la comparaison du nombre de questions et de réponses.

#### COM-02 🟡 Dix fichiers de style sans en-tête, deux en-têtes trop longs
- **Où** :
  - sans en-tête : `CorrectionFilters`, `ExamFrame`, `ExamTopBar`, `QuestionHeading`, `QuestionNumber`, `ResultStats`, `ScoreBar`, `SignImage`, `TrainingTopBar` (`.module.css`), et `src/pages/HomePage.module.css` ;
  - en-têtes trop longs : `LegalSections.tsx:2`, `CorrectionCard.tsx:2`.
- **Recommandation** : une ligne d'en-tête à chacun (règle de CLAUDE.md), et couper les deux lignes longues.

### 5. Clarté

#### CLA-01 🟡 De la ponctuation écrite dans les composants, hors de `texts.ts`
- **Où** : `src/components/CorrectionCard.tsx:43` (« Question 3 sur 40 : », avec une espace ordinaire avant les deux-points), `src/components/CorrectionOption.tsx:31`, `src/components/ExamDatePlate.tsx:76`, `src/components/ThemeRow.tsx:37,40` (séparateur « · ») ; `tools/check-legal.mjs:32` (une espace insécable invisible dans l'expression)
- **Problème** :
  - Ces bouts de texte échappent au contrôle typographique ajouté en n°04, et à la règle « tous les textes dans `texts.ts` ».
  - Dans `check-legal.mjs`, `[^ ]` contient une vraie espace insécable : à la lecture, on croit voir « pas une espace ».
- **Recommandation** : déplacer ces séparateurs dans `texts.ts` (par exemple `texts.correction.questionPrefix`), et écrire ` ` dans l'expression, en passant par Python (K-011).

### 6. Taille des fichiers et fonctions

#### TAI-01 🟡 `src/texts.ts` à 792 lignes (plafond 1000)
- **Où** : `src/texts.ts`
- **Problème** : +6 lignes depuis l'audit n°04. Le fichier reste rangé par écran et lisible.
- **Recommandation** : rien maintenant. Vers 900 lignes, proposer un découpage par écran réuni dans un seul objet `texts`, ce qui demande votre accord.

### 7. Factorisation et simplification

#### FAC-01 🟡 Contrôles automatiques à compléter
- **Où** : `tools/check-exam.mjs:182`, `tools/check-training.mjs:142`, `tools/check-exam-date.mjs:57`, `tools/check-progress.mjs:36`, `tools/check.mjs`
- **Problème** :
  - Les contrôles de reprise fabriquent l'enregistrement à la main au lieu d'appeler les vraies fonctions `saveExam` et `saveTraining`. Le trajet complet « enregistrer, puis relire » n'est jamais exécuté.
  - `getOptionStatus`, qui décide des marques ✓ / ✕ de la correction, n'est pas contrôlée.
  - Les cas « changement d'heure » des dates ne veulent dire quelque chose que sur un ordinateur à l'heure de Paris.
- **Recommandation** :
  - simuler le stockage (comme le fait déjà `checkThemeColor`) et appeler les vraies fonctions ;
  - ajouter un contrôle de `getOptionStatus` ;
  - fixer `process.env.TZ = 'Europe/Paris'` en tête de `check.mjs` ;
  - ajouter le contrôle du délai de BUG-02 quand il sera fait.

#### FAC-02 🟡 Mise en ligne et commandes : petits réglages
- **Où** : `.github/workflows/deploy.yml:37-40`, `package.json`
- **Problème** :
  - La mise en ligne construit l'app sans lancer `npm run lint`. `npm run check` ne peut pas tourner chez GitHub : il a besoin du texte du PDF, qui reste sur l'ordinateur.
  - `npm run dev` répète `--host`, déjà réglé dans `vite.config.ts`.
  - `npm run format` ne met en forme que `src/`, pas `tools/` ni `vite.config.ts`.
- **Recommandation** : ajouter `npm run lint` avant la construction dans `deploy.yml`, retirer le `--host` en double, et étendre `format` à `tools/` et aux fichiers de configuration.

## Plan de nettoyage

| Lot | Contenu | Constats | Effort | Risque | Quand |
|---|---|---|---|---|---|
| 1 | Bugs | BUG-01, BUG-02, BUG-03, BUG-04, BUG-05, BUG-07 | S | Faible | En premier ; BUG-01 et BUG-02 se voient à l'usage |
| — | Décision de style | BUG-06 | S | Faible | À trancher par vous (liseré blanc ou gris en mode sombre) |
| 2 | Code mort | MORT-01, MORT-02 | S | Très faible | Avec le lot 1 ou 3 |
| 3 | Doublons | DUP-01, DUP-02, DUP-03 (DUP-04 facultatif) | M | Faible | Peut attendre ; DUP-02 va bien avec BUG-01 |
| 4 | Taille | TAI-01 | — | — | Rien maintenant |
| 5 | Clarté et commentaires | COM-01, COM-02, CLA-01 | S | Très faible | Peut attendre |
| 6 | Contrôles et mise en ligne | FAC-01, FAC-02 | M | Très faible | Peut attendre |

### Lot 1 — Bugs
- **Étapes** :
  - classe `text-button` sur le bouton « Abandonner » de l'entraînement ;
  - délai après « Vérifier » dans `trainingReducer` ;
  - `navigator.storage.persist()` au démarrage ;
  - meilleur score `null` sans examen ;
  - focus des écrans de message et croix muette ;
  - examen repris relu une seule fois.
- **Fichiers touchés** : `CurrentTrainingCard.tsx`, `trainingSession.ts`, `useTrainingSession.ts`, `main.tsx` (ou `appearance.ts`), `attempt.ts`, `HistoryStats.tsx`, `MessageScreen.tsx`, `ExamDateForm.module.css`, `ExamPage.tsx`, et les contrôles dans `tools/check-training.mjs` et `tools/check-history.mjs`.
- **Vérification après coup** :
  - `npm run build`, `npm run lint`, `npm run check` ;
  - dans le navigateur : carte « Entraînement en cours » en clair et en sombre (bouton souligné, 44 px) ;
  - double appui à 150 ms (la correction reste affichée) ;
  - historique avec seulement des entraînements (« – ») ;
  - examen repris jusqu'au résultat ;
  - sur le téléphone : la protection des données est accordée.

### Lot 2 — Code mort
- **Étapes** : propriétés rendues obligatoires ; polices limitées au latin, après un script qui vérifie les caractères utilisés.
- **Vérification après coup** : `npm run build` ; `npm run check` (le contrôle hors ligne recompte les fichiers gardés) ; coup d'œil aux titres et accents dans le navigateur.

### Lot 3 — Doublons
- **Étapes** : classes communes dans `PauseSheet` et contrôle `checkPanelFocus` resserré ; `AbandonButton` commun ; `.choice-card` commun ; éventuellement `.eyebrow`.
- **Vérification après coup** : `npm run check` ; en clair et en sombre, au clavier (méthode K-016) : pause d'un entraînement, réponses d'examen, cartes de Réglages et choix du chrono.

### Lot 5 — Clarté et commentaires
- **Étapes** : reprendre les commentaires de COM-01 et COM-02 ; déplacer les séparateurs dans `texts.ts` ; ` ` écrit en clair dans `check-legal.mjs`.
- **Vérification après coup** : `npm run check` (le contrôle typographique couvre alors ces textes) ; correction d'un examen à l'écran.

### Lot 6 — Contrôles et mise en ligne
- **Étapes** : stockage simulé et vraies fonctions d'enregistrement dans les contrôles ; contrôle de `getOptionStatus` ; fuseau horaire fixé ; `npm run lint` dans la mise en ligne ; commandes `dev` et `format`.
- **Vérification après coup** : `npm run check` ; contre-essai (casser volontairement `getOptionStatus`, le contrôle doit échouer) ; un envoi sur GitHub pour voir la mise en ligne passer.

## Points positifs
- **Règles de l'examen tenues dans la logique** : retour en arrière refusé par `examReducer` lui-même ; « Valider » inactif sans réponse, donc une réponse vide ne vient que du chrono à 0 ; chrono calculé depuis l'heure limite (juste après une mise en veille) ; un seul endroit calcule le score (`correctExam`).
- **Données relues avec méfiance** : chaque enregistrement (examen, séance, date, historique) est vérifié champ par champ, puis comparé au contenu de l'app. Une donnée abîmée ou ancienne est ignorée sans planter.
- **Mise à jour sans risque pour un examen** : le service worker attend l'accord (`prompt`), sans `clientsClaim`, et l'app tient en un seul fichier JavaScript. Une nouvelle version ne peut ni couper un examen ni lui retirer un morceau.
- **Accessibilité soignée** : focus déplacé à chaque question et au verdict, rendu après la pause ; juste et faux toujours signalés par une icône ou un texte en plus de la couleur ; courbe des scores utilisable au clavier et annoncée ; texte alternatif des panneaux neutre pendant l'examen (vérifié aussi pour les 9 schémas).
- **Styles disciplinés** : aucune couleur écrite en dur, aucun texte sous 16 px hors BUG-01, aucune classe CSS inutilisée, aucune dépendance inutile.
