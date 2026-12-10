# Audit de code n°04

- **Date** : 2026-12-10
- **Milestone** : M6 — Mise en ligne (voir Docs/MILESTONES.md) : M6.1 hébergement sur GitHub Pages, M6.2 textes légaux ; M6.3 et M6.4 (comptes) reportées en M7. L'audit couvre aussi ce qui a été ajouté depuis l'audit n°03 : M4 (repères, lexique des panneaux, sources, signalement, schémas) et M5 (réglages, app installable et hors ligne, accessibilité).
- **Périmètre** : `src/`, `tools/check*.mjs`, `index.html`, `vite.config.ts`, `.github/workflows/deploy.yml`, avec une lecture prioritaire du code ajouté en M4, M5 et M6 ; suivi des constats des audits n°01 et n°03. Exclus : `node_modules/`, `dist/`, `src/data/*.json` (générés ; vérifiés par `npm run check`), `tools/out/`.
- **Audit précédent** : [AUDIT_03.md](AUDIT_03.md) (fin de M3)

> Rapport en lecture seule : aucun fichier de code n'a été modifié pendant cet audit.

## Synthèse

| Catégorie | 🔴 Critique | 🟠 Important | 🟡 Mineur |
|---|---|---|---|
| Bugs | 0 | 0 | 1 |
| Code mort | 0 | 0 | 1 |
| Code dupliqué | 0 | 0 | 2 |
| Commentaires | 0 | 0 | 1 |
| Clarté | 0 | 0 | 1 |
| Taille | 0 | 0 | 1 |
| Factorisation | 0 | 0 | 1 |
| **Total** | **0** | **0** | **8** |

**État général** : rien de grave. M4 à M6 ont ajouté environ 2 500 lignes. La logique nouvelle est faite de fonctions pures, vérifiées par des contrôles automatiques (88 aujourd'hui, contre 68 à l'audit n°03) :
- apparence (`appearance.ts`) ;
- lexique des panneaux (`signLexicon.ts`) ;
- sources des corrections (`questionSources.ts`) ;
- e-mail de signalement (`errorReport.ts`) ;
- adresses sous `/code-training/` (`publicUrl.ts`).

Les points sensibles de la mise en ligne sont tous contrôlés :
- dossier de publication pour la version construite et la prévisualisation (K-017) ;
- fichiers gardés hors ligne ;
- manifest ;
- balise `noindex`.

Les constats relèvent du rangement :
- **Typographie** : 57 textes de l'interface ont encore une espace ordinaire avant « : ; ! ? ». Les textes du cahier et les textes légaux, eux, sont contrôlés.
- **Styles** : quelques petits styles sont recopiés.
- **Taille** : `texts.ts` grossit (786 lignes, plafond 1 000).
- **Adresses** : deux adresses e-mail restent à remplir, alors que l'app sert désormais à un usage personnel.

## Mesures

Les mesures ont été faites avec `measure.py` et `duplicates.py`, puis vérifiées à la lecture. `npm run build` (sans avertissement), `npm run lint` et `npm run check` passent ; ce dernier affiche « Tous les contrôles sont bons » avec 88 contrôles.

| Indicateur | Valeur | Audit précédent |
|---|---|---|
| Fichiers source | 204 (TS, TSX, CSS, MJS, Swift) | 163 |
| Lignes de code | 12 324 (lignes vides comprises) | 9 829 |
| Fichiers > 1000 lignes | 0 | 0 |
| Fonctions > 50 lignes | 20 réelles, toutes des composants d'affichage. Nouvelles depuis l'audit n°03 : `SettingsPage` (83) et `SignLexiconPage` (53), des écrans couverts par l'exception des 200 lignes ; `PauseSheet` (62) a pris quelques lignes en M5.3 pour rendre le focus (K-015). Le script en signale aussi deux de trop : l'objet `texts` et la petite fonction `familyName` | 15 |
| Fonctions > 100 lignes | 0 | 0 |
| Blocs dupliqués | 9, tous en CSS ; 2 nouveaux ou agrandis depuis l'audit n°03 (voir DUP-01 et DUP-02) | 8 |

### Fichiers les plus longs
| Fichier | Lignes | Taux de commentaires |
|---|---|---|
| `src/texts.ts` | 786 au total (633 de code), plafond de 1000 accordé le 2026-12-09 | 18,0 % |
| `tools/parse.mjs` | 403 (308 de code), inchangé depuis M0 | 18,2 % |
| `tools/check.mjs` | 259 de code | 18,5 % |
| `tools/check-training.mjs` | 242 | 8,7 % |
| `tools/check-exam.mjs` | 185 | 9,2 % |
| `src/styles/global.css` | 152 | 23,7 % |
| `src/lib/examSession.ts` | 141 | 30,5 % |

## Suivi de l'audit précédent

| Constat | État | Commentaire |
|---|---|---|
| AUDIT_03, BUG-01 à FAC-01 (11 constats) | ✅ Corrigés le 2026-12-10 | Vérifié à la lecture : barre d'onglets (K-010), date d'examen, textes, styles de lien, règle de saisie de la date |
| AUDIT_03, question ouverte sur l'ordre des titres de l'Accueil | ✅ Réglée en M5.3 | L'audit d'accessibilité de M5.3 n'a trouvé aucun saut de niveau de titre sur les 19 écrans |
| AUDIT_01, points `tools/` (TAI-01, CLA-01, CLA-02, CLA-03, CLA-05) | ⏳ Toujours présents | Comme prévu : à traiter à la prochaine modification de l'extraction. `parse.mjs` n'a pas bougé |

## Constats

### 1. Bugs

#### BUG-01 🟡 Barre d'état d'Android probablement couleur sable quand l'app est en mode sombre — probable, non vérifié sur téléphone
- **Où** : `vite.config.ts:35-36` (`theme_color: '#f1e5d1'`), `index.html` (pas de balise `theme-color`)
- **Problème** : la couleur de la barre du téléphone vient du manifest, qui ne connaît qu'une couleur : le sable du thème clair. En mode sombre, l'app installée garderait donc une barre claire au-dessus d'un écran sombre. C'est une gêne visuelle, sans effet sur le fonctionnement. Je n'ai pas pu l'essayer sur un Android.
- **Recommandation** : d'abord regarder sur votre téléphone, en mode sombre. Si c'est le cas : ajouter une balise `<meta name="theme-color">` que `applyTheme` met à jour avec la couleur de fond du thème affiché (une ligne dans `appearance.ts`, une dans `index.html`).

### 2. Code mort

#### MORT-01 🟡 Des fonctions marquées « exportées » ne servent que dans leur propre fichier
- **Où** : `src/lib/appearance.ts:48` et `:54` (`applyTheme`, `applyTextSize`), `src/lib/signLexicon.ts:99` (`normalizeForSearch`), `src/components/ChoiceCards.tsx:6` (type `ChoiceCard`)
- **Problème** : « exportée » signifie « utilisable par d'autres fichiers ». Celles-ci ne le sont nulle part ailleurs, et le mot laisse croire le contraire au lecteur. C'est sans effet sur l'app.
- **Recommandation** : retirer `export` devant ces quatre noms. Les types exportés des modules de données, eux, restent : ils décrivent ce que les fonctions renvoient.

### 3. Code dupliqué

#### DUP-01 🟡 Le style du champ de saisie et celui de la liste verticale sont recopiés
- **Où** :
  - champ : `src/components/ExamDateForm.module.css:28-37` et `src/pages/SignLexiconPage.module.css:21-31` (même champ de 50 px à bord épais) ;
  - liste : `src/pages/GuidePage.module.css:20-26` et `src/pages/SignLexiconPage.module.css:43-49`.
- **Problème** : le commentaire du champ dit déjà « comme le formulaire de date d'examen ». Si l'on change l'un, l'autre ne suit pas.
- **Recommandation** : une classe commune `.text-input` dans `global.css`, comme `.section-title` et `.text-button`. Pour la liste, la recopie est courte (7 lignes) : la laisser telle quelle, ou créer une classe commune en même temps.

#### DUP-02 🟡 Le cadre des panneaux bleu nuit est écrit deux fois, réglage du contour clavier compris
- **Où** : `src/components/InfoPanel.module.css:3-13`, `src/components/RememberPanel.module.css:3-11`
- **Problème** : la correction de M5.3 (contour clavier blanc, K-016) a dû être recopiée dans les deux fichiers. Un troisième panneau bleu devrait penser à la reprendre. `checkPanelFocus` ne contrôle que ces deux panneaux, donc il ne verrait pas l'oubli.
- **Recommandation** : une classe commune (par exemple `.navy-panel` dans `global.css`) qui porte le fond, le liseré et `--color-focus`, utilisée par les deux panneaux. Adapter `checkPanelFocus` pour qu'il vérifie cette classe.

### 4. Commentaires

#### COM-01 🟡 Deux commentaires à reprendre
- **Où** : `src/pages/GuidePage.tsx:4` ; `tools/check-settings.mjs:51` et le message du contrôle
- **Problème** :
  - L'en-tête de `GuidePage` finit par une ligne de 150 caractères, qui recolle deux phrases (liens, puis `npm run check`).
  - `checkIndexScript` annonce que le script et l'app sont d'accord « dans tous les cas ». Or les valeurs inconnues (par exemple une taille « géante ») ne sont pas essayées. Dans ce cas, le script de `index.html` pose la valeur telle quelle, puis `startAppearance` la remplace aussitôt : aucun effet visible, mais le commentaire en promet trop.
- **Recommandation** : couper la ligne de `GuidePage`. Ajouter une valeur inconnue aux cas essayés par `checkIndexScript`, ou écrire « pour toutes les valeurs prévues ».

### 5. Clarté

#### CLA-01 🟡 57 textes de l'interface gardent une espace ordinaire avant « : ; ! ? »
- **Où** : `src/texts.ts`, par exemple :
  - `examDate.emptyTitle` (« … de votre examen ? ») ;
  - `examDate.planLabel` (« Rythme conseillé : ») ;
  - `path.rate` (« Réussite : … ») ;
  - `sources.creditSigns` (« Panneaux (30 dessins) : … »).
- **Problème** : en typographie française, une espace insécable va avant ces signes. Sinon, le signe peut se retrouver seul en début de ligne sur un petit écran. Les textes du cahier (`checkFrenchSpaces`) et les textes légaux (`checkLegalTexts`) sont corrects et contrôlés ; le reste de l'interface ne l'est pas. Ce point a déjà été relevé pendant M4, sans être tranché.
- **Recommandation** :
  - remplacer ces espaces par ` ` avec un petit script. Passer par Python, à cause du piège K-011 ;
  - puis étendre à tout `texts` le contrôle de `check-legal.mjs`, qui parcourt aussi les textes produits par les fonctions (exemple : `path.rate(1)`).

### 6. Taille des fichiers et fonctions

#### TAI-01 🟡 `src/texts.ts` atteint 786 lignes (plafond 1 000)
- **Où** : `src/texts.ts`
- **Problème** : le fichier a pris 270 lignes depuis l'audit n°03, dont environ 95 de textes légaux. Il reste lisible (rangé par écran, commenté), mais il approche du plafond accordé le 2026-12-09.
- **Recommandation** : rien à faire maintenant. Vers 900 lignes, proposer de le découper par écran (`src/texts/legal.ts`, `src/texts/exam.ts`…), réunis dans un seul objet `texts`, pour que la traduction reste possible depuis un seul point. Cela demande l'accord de l'utilisateur, puisque CLAUDE.md prévoit un fichier unique.

### 7. Factorisation et simplification

#### FAC-01 🟡 Deux adresses e-mail à remplir, pour une app qui sert désormais à un usage personnel
- **Où** : `src/lib/errorReport.ts:10` (`REPORT_EMAIL`), `src/lib/contact.ts:5` (`CONTACT_EMAIL`)
- **Problème** :
  - Les deux constantes valent `null` : le bouton « Signaler une erreur » et la partie « Contact » sont cachés.
  - Elles désigneraient probablement la même adresse.
  - Depuis le 2026-12-10, l'app est d'usage personnel, sans publication. M4.4 attend toujours cette adresse, ce qui laisse M4 ouverte.
- **Recommandation** : décision à prendre par l'utilisateur.
  - Soit reporter M4.4 en M7 et laisser le code tel quel : il est prêt et contrôlé.
  - Soit, si une adresse est donnée un jour, n'en garder qu'une (`CONTACT_EMAIL`, utilisée par le signalement).

## Plan de nettoyage

| Lot | Contenu | Constats | Effort | Risque | Quand |
|---|---|---|---|---|---|
| 1 | Bug | BUG-01 (après essai sur le téléphone) | S | Faible | Quand vous voulez ; seulement si la barre sable se voit |
| 2 | Code mort | MORT-01 | S | Très faible | Avec le lot 3 ou 5 |
| 3 | Doublons | DUP-01, DUP-02 | S | Faible | Peut attendre |
| 4 | Taille | TAI-01 | — | — | Rien maintenant ; à revoir vers 900 lignes |
| 5 | Clarté et commentaires | CLA-01, COM-01 | S | Faible | Peut attendre ; CLA-01 est le plus visible |
| — | Décision | FAC-01 | — | — | À trancher par l'utilisateur (reporter M4.4 ?) |

### Lot 1 — Bug
- **Étapes** : vérifier en mode sombre sur le téléphone. Si la barre est sable, ajouter la balise `theme-color` et sa mise à jour dans `applyTheme`.
- **Fichiers touchés** : `index.html`, `src/lib/appearance.ts`, `tools/check-settings.mjs` (le script de `index.html` doit rester d'accord avec l'app).
- **Vérification après coup** : `npm run check`, puis l'app installée sur Android en clair, en sombre et en automatique.

### Lot 2 — Code mort
- **Étapes** : retirer `export` devant les quatre noms de MORT-01.
- **Vérification après coup** : `npm run build` (TypeScript signalerait un usage oublié) et `npm run lint`.

### Lot 3 — Doublons
- **Étapes** :
  - classe `.text-input` (et éventuellement une liste verticale commune) dans `global.css` ;
  - classe `.navy-panel` pour `InfoPanel` et `RememberPanel` ;
  - adapter `checkPanelFocus`.
- **Fichiers touchés** : `global.css`, les CSS et TSX de `ExamDateForm`, `SignLexiconPage`, `GuidePage`, `InfoPanel`, `RememberPanel`, `tools/check-accessibility.mjs`.
- **Vérification après coup** :
  - `npm run check` ;
  - dans le navigateur, en clair et en sombre : formulaire de date, recherche du lexique, Accueil (panneaux bleus) et « À retenir » ;
  - contour clavier mesuré avec Tab (méthode K-016).

### Lot 5 — Clarté et commentaires
- **Étapes** :
  - remplacer les espaces (script Python, K-011) ;
  - étendre le contrôle typographique à tout `texts` ;
  - corriger les deux commentaires de COM-01.
- **Fichiers touchés** : `src/texts.ts`, `tools/check-legal.mjs` (ou un nouveau `tools/check-texts.mjs`), `src/pages/GuidePage.tsx`, `tools/check-settings.mjs`.
- **Vérification après coup** :
  - `npm run check` ;
  - contre-essai : remettre une espace ordinaire dans un texte, le contrôle doit échouer ;
  - coup d'œil à quelques écrans en 320 px.

## Points positifs
- **Mise en ligne simple et sûre** :
  - fichier de mise en ligne repris du modèle officiel de Vite, actions épinglées par leur empreinte, droits minimum ;
  - aucune donnée personnelle dans le dépôt (auteur : adresse anonyme de GitHub) ;
  - `tools/out/` exclu.
- **Chemins de publication tenus en un seul endroit** (`PUBLISHED_BASE`, `toPublicUrl`, `basename`). Ils sont vérifiés par `npm run check` (K-017), avec un contre-essai sur l'ancienne règle.
- **Hors ligne contrôlé** : chaque fichier construit doit être gardé sur l'appareil, et une nouvelle version n'interrompt jamais un examen (pas de `clientsClaim`).
- **Accessibilité outillée** :
  - titre d'onglet sur chaque écran et focus sur le titre à chaque changement d'écran ;
  - focus rendu à la fermeture de la pause ;
  - contours clavier mesurés avec de vraies pressions sur Tab.
- **Contenus vérifiés à la source** : textes légaux appuyés sur CNIL, LCEN et docs.github.com ; familles des panneaux d'après l'IISR ; liens vers les sources limités aux sujets vérifiés.
- **Bonnes habitudes conservées** : aucune donnée en double, aucun `any`, aucun « TODO » oublié, aucune classe CSS inutilisée.
