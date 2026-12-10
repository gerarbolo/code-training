# Code Training — consignes du projet

Web app publique d'examens blancs du code de la route (permis B, France), construite à partir du cahier PDF de l'auteur (`../Ressources/Code_Training_80_examens_corriges.pdf`) : 500 questions uniques, 80 séries de 40 questions, 10 thèmes, 30 panneaux.

Stack : React + TypeScript + Vite, React Router, PWA (`vite-plugin-pwa`) ; contenu en JSON intégré à l'app ; progression dans le navigateur (IndexedDB) ; comptes facultatifs et synchronisation reportés (M7 ; usage personnel décidé le 2026-12-10), hébergement sur GitHub Pages (en ligne depuis le 2026-12-10 : https://gerarbolo.github.io/code-training/, mise en ligne automatique à chaque envoi sur `main`).

---

## 1. Façon de travailler avec l'utilisateur
- L'utilisateur **n'est pas développeur**. Écrire en français, expliquer chaque terme technique en une phrase concrète liée à l'app, dire clairement ce qu'on attend de lui.
- Il dicte souvent à la voix : interpréter les fautes de transcription, et demander en cas de doute.
- Avancer **sous-étape par sous-étape** (`Docs/MILESTONES.md`) et **s'arrêter après chacune** : faire un bilan court (ce qui est fait, comment c'est vérifié, ce qui reste ouvert), puis attendre son feu vert.
- Ne pas changer l'ordre des étapes sans le dire. Ne pas ajouter de fonctionnalité non demandée : la proposer d'abord.
- Pour un choix qui lui revient (style, contenu, priorité), proposer 2 ou 3 options avec une recommandation.
- **Bug repéré = arrêt et alerte.** Dès qu'un bug est repéré (dans le code, les données, un test, ou une erreur commise en travaillant), s'arrêter et prévenir l'utilisateur avant de continuer : ce qui se passe, où, ce que ça touche, la correction proposée. Ne pas le corriger en silence ni poursuivre la tâche en cours sans son accord.
- **Vérifier, ne jamais deviner.** Pour toute information (pour l'utilisateur ou pour avancer soi-même : règle du code de la route, version ou fonctionnement d'une bibliothèque, contenu d'un fichier, résultat d'une commande, état de l'app), aller la vérifier dans la source : le fichier, la documentation officielle, le PDF, une commande ou un essai réel. Si on ne peut pas vérifier, le dire clairement (« non vérifié ») au lieu de présenter une supposition comme un fait.

## 2. Règles de code : simple, lisible, commenté
Le code doit pouvoir être relu et compris facilement, y compris dans plusieurs mois.

**Simple**
- La solution la plus simple qui marche. Pas d'abstraction « pour plus tard ».
- Pas de nouvelle bibliothèque sans raison claire ; toute dépendance ajoutée est notée dans `Docs/ARCHITECTURE.md` avec son « pourquoi ».
- Pas de code astucieux ou condensé : préférer trois lignes claires à une ligne obscure.
- Pas de code mort ni de code commenté laissé « au cas où ».

**Lisible**
- Noms explicites : variables, fonctions et fichiers en anglais, qui disent ce qu'ils font (`computeScore`, `ExamTimer`, `isAnswerCorrect`) ; pas d'abréviations obscures.
- **Un fichier = une responsabilité** (un composant React par fichier). Viser moins de 300 lignes par fichier ; jamais plus de 1000.
- **Fonctions courtes** : viser moins de 40 lignes ; au-delà, découper.
- **Exception pour les écrans** (décision de l'utilisateur, 2026-12-09) : un écran (fichier de `src/pages/` ou composant `…Screen.tsx`) peut aller jusqu'à **200 lignes**, son affichage compris, avant d'être découpé. Ne pas le morceler plus tôt pour la seule longueur ; ne sortir un morceau avant que s'il est réutilisé ailleurs ou s'il a une vraie responsabilité à part. Les écrans déjà découpés en M0 restent tels quels.
- **Exception pour `src/texts.ts`** (audit n°02, TAI-01, option recommandée appliquée le 2026-12-09) : ce dictionnaire de textes, sans logique, peut dépasser 300 lignes (plafond : 1000). Il reste un seul fichier, rangé par écran, pour faciliter la traduction.
- TypeScript en mode strict ; pas de `any`. Types des données dans un seul fichier, conformes à `Docs/ARCHITECTURE.md`.
- Mise en forme homogène (Prettier quand le projet sera créé).
- La logique (score, chrono, tirage, révision) est séparée de l'affichage : fonctions pures dans `src/lib/` (ou équivalent), composants dans `src/components/` et `src/pages/`.

**Commenté (en français)**
- En tête de chaque fichier : 1 à 3 lignes qui disent à quoi il sert.
- Avant chaque fonction ou composant non évident : ce qu'il fait, ses entrées, ce qu'il renvoie.
- Dans le code : expliquer le **pourquoi** (une règle du code de la route, un piège évité), pas répéter le quoi.
  - Bon : `// Barème officiel : 1 point seulement si la réponse est entièrement exacte`
  - Inutile : `// incrémente le score`
- Citer la référence quand une règle métier est codée (fonctionnalité `F-xxx`, entrée `K-xxx`, page du cahier).

## 3. Règles du métier (à respecter partout)
- **Barème** : 1 point si toutes les bonnes réponses sont cochées et aucune mauvaise ; réussite à **35/40**.
- **Mode examen fidèle** : une question à la fois, **20 s par question**, validation automatique à 0 s (réponse vide si rien n'est coché), **pas de retour en arrière**, correction seulement à la fin.
- **Chrono au choix** : 20 s par question, 30 min au total (navigation libre), ou sans chrono.
- **Examen aléatoire** : 40 questions sans doublon, 4 par thème, réponses mélangées.
- **Entraînement** : correction immédiate après chaque question.
- **Sans compte** : tout fonctionne sans inscription ; la progression reste sur l'appareil. Le compte (plus tard) sert seulement à synchroniser.
- Une question de la banque peut apparaître dans plusieurs séries : la progression se suit **par question de la banque** (`Q0001`…), pas par position dans une série.

## 4. Contenu et données
- `src/data/*.json` est **généré** par `tools/` : ne jamais le modifier à la main. Corriger la source (PDF) ou `tools/themes.mjs`, puis relancer la chaîne (commandes dans README.md) et lire `tools/out/rapport.md` (0 anomalie attendue).
- Les identifiants `Q0001…Q0500` et `S01…S80` ne doivent **jamais** changer de sens : la progression des utilisateurs y fait référence.
- Dans `series.json`, `order` donne l'ordre d'affichage des réponses ; les bonnes réponses (`answers`) sont exprimées en clés de la banque. Toujours passer par une fonction dédiée pour convertir, jamais de calcul à la main dans un composant.
- Les thèmes sont déduits (le PDF ne les donne pas) : voir `Docs/CONTENU.md` et `Docs/KNOWLEDGES.md` K-003.
- Toute nouvelle image (photo, schéma) est ajoutée à `Docs/CREDITS.md` avec sa source et sa licence ; les 30 panneaux viennent du cahier de l'auteur.
- Le texte alternatif d'une image de panneau ne doit pas révéler la réponse pendant un examen.

## 5. Interface et design
- **Mobile d'abord** : penser l'écran téléphone en premier, puis l'adapter à l'ordinateur.
- Style **sobre et rassurant** : la question avant tout, pas d'animation pendant la lecture, chrono discret.
- Zones à toucher de 44 × 44 px minimum ; texte de 16 px minimum.
- **Accessibilité** (WCAG AA) : contrastes suffisants, parcours au clavier, lecteur d'écran ; juste/faux jamais signalé par la couleur seule.
- Mode clair et mode sombre prévus dès le départ ; couleurs et polices uniquement via les variables définies dans `Docs/DESIGN.md`.
- **Textes d'interface centralisés** dans un seul fichier (pas de texte en dur dans les composants), pour permettre une traduction plus tard.
- L'app doit pouvoir fonctionner **hors ligne** : pas d'appel réseau indispensable pendant un examen.

## 6. Avant de dire qu'une sous-étape est terminée
1. Le code respecte la section 2 (simple, lisible, commenté).
2. `npm run build` passe sans erreur ni avertissement TypeScript, et `npm run check` affiche « Tous les contrôles sont bons » (logique d'examen + 80 séries comparées au PDF). Quand une sous-étape ajoute de la logique, ajouter ses contrôles dans `tools/check.mjs`.
3. Le parcours concerné a été essayé réellement (navigateur, et téléphone si c'est visuel) ; dire honnêtement ce qui n'a pas pu être testé.
4. La documentation est à jour avec le skill `project-docs` : sous-étape cochée et datée dans MILESTONES.md, statut des `F-xxx` dans FONCTIONNALITES.md, bibliothèques dans ARCHITECTURE.md, bug résolu dans KNOWLEDGES.md.
5. À la fin d'une milestone marquée 🔍, proposer l'audit avec le skill `code-audit`.

## 7. Documentation
| Document | Contenu |
|---|---|
| `Docs/FONCTIONNALITES.md` | Fonctionnalités `F-xxx`, priorités, hors périmètre, questions ouvertes |
| `Docs/MILESTONES.md` | Plan en milestones et sous-étapes, avancement |
| `Docs/ARCHITECTURE.md` | Stack, arborescence, modèle de données, décisions techniques |
| `Docs/DESIGN.md` | Intention visuelle, couleurs, typographie, composants |
| `Docs/CONTENU.md` | Questions, séries, thèmes, identifiants, corrections |
| `Docs/CREDITS.md` | Source et licence de chaque image |
| `Docs/KNOWLEDGES.md` | Bugs rencontrés : **à consulter avant de diagnostiquer un bug** |

## 8. Questions encore ouvertes
Nom définitif de l'app, modèle économique, fichier source du cahier avec les thèmes exacts, adresse e-mail qui reçoit les signalements d'erreur (le canal, e-mail pré-rempli, a été choisi le 2026-12-10), adresse de contact des textes légaux (`CONTACT_EMAIL`), moment où rendre l'app visible sur Google (cachée par `noindex` depuis le 2026-12-10). Ne pas trancher à la place de l'utilisateur.

## 9. Commandes
- Régénérer le contenu depuis le PDF : voir README.md (4 commandes, macOS uniquement).
- Application (depuis `App/`) : `npm run dev` (app locale + adresse Wi-Fi pour le téléphone), `npm run build` (vérifie les types puis construit `dist/`), `npm run lint` (oxlint), `npm run format` (Prettier), `npm run check` (contrôles automatiques, `tools/check.mjs`).
- Organisation du code : `src/lib/` (logique et accès aux données, sans affichage), `src/components/` (éléments réutilisables), `src/pages/` (un fichier par écran), `src/texts.ts` (tous les textes), `src/styles/global.css` (variables de style). Chaque composant a son `Nom.module.css` à côté.
