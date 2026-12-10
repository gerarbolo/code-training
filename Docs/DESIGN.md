# Design — Code Training

Dernière mise à jour : 2026-12-10

Les fichiers sources (maquettes, logos, icônes, captures, palettes) sont dans `Docs/Design/`.

## Intention
**Sobre et rassurante.** L'app accompagne un moment stressant, l'examen du code : elle doit rassurer et laisser toute la place à la question, comme une salle d'examen calme. Pas de décor inutile, pas d'animation qui distrait pendant un examen.

Principes :
- **Mobile d'abord** : une question par écran, utilisable d'une main ; s'adapte ensuite à l'ordinateur.
- **La question avant tout** : énoncé lisible, image du panneau bien visible, réponses en grands boutons.
- **Lettres A à D** toujours visibles, comme dans le cahier et à l'examen.
- **Chrono présent mais discret** : il informe sans affoler (pas de rouge clignotant).
- **Correction claire** : bonne réponse, réponse donnée et explication se distinguent sans dépendre uniquement de la couleur (icône ou texte en plus).
- **Mode clair et mode sombre** dès la conception.

**Direction retenue : prototype Claude Design, direction n° 6** (`Ressources/Code Training Prototype/`, 10 écrans au format téléphone 390 × 844). Les écrans HTML du dossier `ecrans/` font référence ; les composants du dossier `design-system/` (avec ombres) correspondent à une première direction abandonnée. Planches : `Docs/Design/prototype-planche-1.png` et `-2.png`.

Esprit : **signalisation routière éditoriale**. Fond sable, encre anthracite, gros titres très gras, panneaux bleus à liseré blanc, ronds rouges « limitation de vitesse » pour les numéros, plaques jaunes pour le chrono. Formes nettes : contours de 2 px, **aucune ombre**.

Les valeurs ci-dessous sont dans `src/styles/global.css` : les composants n'utilisent que ces variables.

## Couleurs
Contraintes : contraste texte/fond WCAG AA (4,5:1) ; juste/faux toujours signalé aussi par une icône ✓ / ✕ ou un texte, jamais par la couleur seule.

**Palette de la marque**
| Token | Valeur | Usage |
|---|---|---|
| `--brand-charcoal` | #33343F | Encre (texte), boutons principaux, filets |
| `--brand-navy` | #2A3D58 | Panneaux bleus, réponse sélectionnée |
| `--brand-sky` | #B8E0F3 | Sur-titres dans un panneau bleu ; contour clavier en mode sombre |
| `--brand-sand` | #F1E5D1 | Fond des écrans |
| `--brand-cream` | #FBF7F0 | Fond pendant une question |
| `--brand-slate` | #7789A5 | Décor uniquement (2,9:1, trop pâle pour du texte) |

**Signaux**
| Token | Valeur | Usage |
|---|---|---|
| `--signal-green` | #29724F | Réussite, bouton « go ». Le prototype dit #2E7D57, mais ce vert ne fait que 4,3:1 sur vert pâle : assombri pour passer AA (4,9:1) |
| `--signal-green-soft` | #DDF1E6 | Fond d'une bonne réponse en correction |
| `--signal-red` | #B3403A | Erreur, rond rouge du numéro de question |
| `--signal-red-soft` | #F8E1DE | Fond d'une mauvaise réponse en correction |
| `--signal-yellow` | #F0C36B | Plaque du chrono, plaques d'information |

**Rôles** (ce qu'utilisent les composants)
| Token | Clair | Sombre |
|---|---|---|
| `--color-background` | sable #F1E5D1 | #1E1F27 |
| `--color-background-exam` | crème #FBF7F0 | #1E1F27 |
| `--color-surface` (cartes, réponses) | #FFFFFF | #2B2C36 |
| `--color-text` | anthracite #33343F | sable #F1E5D1 |
| `--color-text-muted` | #5B6478 (4,8:1 sur sable) | #A9B6CA |
| `--color-rule` (filets épais) | anthracite | sable |
| `--color-track` (fond des barres) | #E3DACB | #41434F |
| `--color-road` (route du parcours, décor) | #33343F | #41434F |
| `--color-panel` / `--color-panel-text` | bleu nuit / blanc | idem |
| `--color-action` / `--color-action-text` (bouton « VÉRIFIER ») | anthracite / sable | sable / anthracite |
| `--color-go` / `--color-go-text` | vert / blanc | idem |
| `--color-success` / `--color-success-soft` (correction « juste ») | #29724F / #DDF1E6 | #6FD3A0 / #1F3A2E |
| `--color-danger` / `--color-danger-soft` (correction « faux ») | #B3403A / #F8E1DE | #F2948C / #45262A |
| `--color-focus` (contour de navigation au clavier) | bleu nuit | ciel #B8E0F3 |
| `--color-progress` (barre d'avancement) | bleu nuit | ciel #B8E0F3 (le bleu nuit ne se voit pas sur fond sombre) |
| `--color-sign-surface` (fond des panneaux et ronds numérotés) | blanc | blanc (comme un vrai panneau) |
| `--color-on-signal` (texte sur vert ou rouge) | blanc | blanc |
| `--color-scrim` (voile derrière la fenêtre de pause) | anthracite à 72 % | noir à 60 % (l'anthracite éclaircirait le fond sombre ; audit n°05) |

Valeurs du prototype pas encore utilisées (variables retirées le 2026-12-09, audit n°01, à recréer au premier besoin) : filets fins de liste #C9BBA3 (sombre #41434F) ; sur-titres dans un panneau bleu = ciel #B8E0F3.

Thème au choix dans l'écran Réglages (M5.1, 2026-12-10) : **Automatique** (suit le réglage clair ou sombre du téléphone, même pendant que l'app est ouverte), **Clair** ou **Sombre**. Les couleurs de la colonne « Sombre » s'appliquent quand `<html>` porte `data-theme="dark"` ; les contrôles du navigateur (calendrier, croix « effacer ») suivent le thème de l'app grâce à `color-scheme`, posé une seule fois sur la page.

## Typographie
Polices intégrées à l'app (paquets `@fontsource`, licence OFL) : pas d'appel à Google Fonts, fonctionne hors ligne.

| Rôle | Police | Taille | Graisse | Interligne |
|---|---|---|---|---|
| Grand titre d'écran (h1) | Archivo Black | 36–40 px | 400 (seule graisse, déjà très grasse) | 1,1 ; lettres resserrées −0,02 em |
| Nom de l'app dans l'en-tête | Archivo Black, capitales | 16 px | 400 | — |
| Chiffres (score, numéro, chrono) | Archivo Black | selon l'élément | 400 | — |
| Texte courant | Archivo | 16 px minimum | 400 | 1,5 |
| Réponses | Archivo | 17 px | 700 | — |
| Boutons | Archivo | 16 px | 800 ; bouton principal en capitales espacées (+0,05 em) | — |
| Sur-titres (« ÉTAPE 6 · THÈME 6 ») | Archivo, capitales | 12–13 px dans le prototype → **16 px chez nous** (règle du projet ; appliqué partout depuis le 2026-12-09, KNOWLEDGES K-008) | 800, espacement +0,1 em | — |

Le prototype utilise 13 px pour les onglets et certains libellés : l'app monte à 16 px minimum (règle CLAUDE.md).

**Taille du texte réglable** (Réglages, M5.1) : Normale (100 %), Grande (115 %) ou Très grande (130 %). Toutes les tailles de police sont en rem : elles grandissent ensemble ; espacements, arrondis et zones à toucher (en px) ne bougent pas. Les tailles du tableau ci-dessus sont celles de la taille Normale. Avec le texte agrandi sur petit écran, les éléments côte à côte passent l'un sous l'autre plutôt que de déborder (Précédente / Suivante, « Réglages » dans l'en-tête ; K-013).

## Espacements et grille
- Grille de 4 px : `--space-xs` 4, `--space-s` 8, `--space-m` 16, `--space-l` 24, `--space-xl` 40.
- Marges latérales de 24 px, comme le prototype.
- Colonne de 480 px maximum (`--content-width`), centrée : sur ordinateur, l'app garde sa forme « téléphone ».
- Zones tactiles de 44 × 44 px minimum ; réponses et boutons font 52–56 px de haut.
- Arrondis : 12 px `--radius-s` (plaques), 14 px `--radius-panel` (cadre intérieur des éléments à liseré blanc, réponses corrigées), 16 px `--radius-m` (réponses, boutons), 20 px `--radius-l` (cartes), pilule `--radius-pill` (barres). Un cadre « panneau » a un arrondi extérieur = intérieur + marge (courbes parallèles).

## Composants
Repris des écrans du prototype. ✅ = déjà dans l'app.

- ✅ **En-tête** : « CODE TRAINING » en Archivo Black capitales, filet de 2 px dessous ; à droite, le lien « Réglages » (M5.1, même style que les onglets : 600, et 800 souligné sur l'écran Réglages ; passe à la ligne, calé à droite, si le texte très grand ne tient pas). Le prototype y mettait une info courte (série en cours, « 6 jours de suite »).
  Sur les écrans plein écran (résultat, bilan), le même en-tête est le composant `ScreenHeader`.
- ✅ **Bouton-lien** (classe globale `.text-button`) : texte 16 px/800 souligné (décalage 4 px), sans fond ni bord, 44 px de haut ; pour les actions secondaires, moins visibles qu'un bouton : « Abandonner » (blanc sur le panneau bleu), « Quitter la séance », « Effacer ma date », « Modifier » (anthracite sur la plaque jaune, sans marge, contour de focus anthracite).
- ✅ **Champ de saisie** (classe globale `.text-input`, audit n°04) : 50 px de haut, bord anthracite de 2 px, coins de `--radius-panel`, fond `--color-surface` ; date et lieu d'examen, recherche du lexique.
- ✅ **Panneau bleu nuit** (classes globales `.navy-panel` et `.navy-panel-inner`, audit n°04) : fond bleu nuit, marge de 4 px, liseré blanc de 3 px à l'intérieur ; contour clavier blanc pour tout ce qu'il contient (K-016). Utilisé par `InfoPanel` et `RememberPanel` ; tout nouveau panneau bleu qui contient un bouton ou un lien le reprend.
- ✅ **Petit titre de section** (classe globale `.section-title`) : Archivo 16 px/800, capitales espacées de 0,1 em, filet de 2 px dessous (« EXAMENS ET ENTRAÎNEMENTS », « VOS THÈMES, DU PLUS FAIBLE AU PLUS FORT »).
- ✅ **Écran de message** (`MessageScreen`) : titre en Archivo Black, une phrase, puis les boutons empilés (« Cette série n'existe pas », « Aucune erreur à revoir », « Une séance est déjà en cours » avec « Reprendre la séance en cours » en vert et « Commencer la nouvelle séance » en contour).
- ✅ **Barre d'onglets** : en bas, liens texte séparés du contenu par un filet de 2 px ; onglet actif en graisse 800 **et** souligné. Sous 368 px de large, les onglets se répartissent la largeur (8 px au moins entre eux) et passent à la ligne en dernier recours, pour ne jamais faire défiler la page de côté (K-010). Prototype : Parcours · Examens · Thèmes · Profil ; l'app a pour l'instant Accueil · Séries · Thèmes · Historique.
- ✅ **Bouton « go »** (`ButtonLink` variante `go`) : vert, liseré blanc de 3 px (`--color-sign-surface` : blanc aussi en mode sombre, choix de l'utilisateur du 2026-12-10, audit n°05), arrondi 14–16 px, 52 px de haut (« C'est parti », « Commencer »).
- ✅ **Bouton secondaire** : contour anthracite de 2 px, fond transparent, 52 px.
- ✅ **Carte de série** : fond blanc, contour de 2 px, arrondi 16 px, titre en Archivo Black.
- ✅ **Bouton principal** (`Button`) : fond anthracite, texte sable, capitales espacées, 56 px, arrondi 16 px (« VÉRIFIER », « VALIDER »). Variantes `go` (vert, « Commencer », « Terminer ») et `secondary` (contour, « Précédente ») ; désactivé = contour en pointillés.
- ✅ **Cartes de choix** (`ChoiceCards`) : cartes au style des réponses (titre 17 px/800 + phrase d'aide) ; choisie = effet panneau bleu nuit avec ✓. Vrais boutons radio cachés (flèches du clavier). Servent au **choix du chrono** (`TimerChoice`, écran « Prêt ? » et Réglages) et aux choix du thème et de la taille du texte.
- ✅ **Réglages** (`SettingsPage`, M5.1 ; le prototype les plaçait dans le Profil) : titre, phrase grise « Chaque choix s'applique tout de suite… », puis trois groupes de cartes de choix séparés de 40 px : THÈME, TAILLE DU TEXTE, CHRONO PAR DÉFAUT (avec une phrase grise : il change aussi quand on choisit un autre chrono avant un examen).
- ✅ **Panneau d'information** (`InfoPanel`) : panneau bleu nuit à liseré blanc, comme « Nouvel examen » du prototype ; sur-titre ciel en capitales, titre en Archivo Black, filet blanc, ligne de détails, puis les boutons.
- ✅ **Carte « Nouvel examen »** (`NewExamCard`, sur-titre « AU HASARD », « 40 questions · 4 par thème », bouton « go » Commencer) en haut de la liste des séries, et **carte « Examen en cours »** (`CurrentExamCard`, bouton « go » Reprendre, lien souligné Abandonner) au-dessus d'elle et de l'Accueil : toutes deux en `InfoPanel`.
- ✅ **Pastille d'état** (`Pill`) : fond pâle, texte 16 px/800, arrondi 10 px ; vert « ✓ Réussi », rouge « ✕ Échoué », neutre (`--color-track`) « Faite · 31/40 ». Toujours une icône ou un mot en plus de la couleur ; contrastes 4,5:1 à 8,9:1.
- ✅ **Badge de série** (`SeriesBadge`) : pastille sous « 40 questions » : vert « ✓ 37/40 » (meilleur score, réussie) ou neutre « Faite · 31/40 ».
- ✅ **Historique** (`HistoryStats`, `HistoryItem`, prototype Examens.html) : quatre tuiles blanches en damier 2 × 2 (ronds cerclés de rouge « examens passés » et « jours de suite », ronds bleu nuit « dernier score » et « meilleur score » ; « – » s'il n'y a pas encore d'examen), puis l'indice « prêt » et la courbe (ci-dessous), titre « EXAMENS ET ENTRAÎNEMENTS » en capitales sur filet épais, puis une ligne par examen ou séance : nom, date courte et chrono (examen seulement) à gauche ; score en Archivo Black et pastille dessous, à droite (« ✓ Réussi », « ✕ Échoué », ou neutre « Entraînement » pour une séance) ; filet fin entre les lignes. Les tuiles ne comptent que les examens, sauf « jours de suite » (examens et séances).
- ✅ **Parcours guidé** (`GuidedPath`, `PathRoad`, M3.5 ; prototype Accueil.html) : sur l'Accueil, titre « VOTRE PARCOURS » sur filet, « Étape 6 sur 10. Encore 2 étapes avant l'examen blanc. » en gras, la règle en gris ; carte `InfoPanel` de l'étape en cours (sur-titre « ÉTAPE 6 · THÈME 6 », thème, « Réussite : 38 % », bouton « go » « C'est parti ») ; puis la route : bande `--color-road` de 36 px à pointillés sable de 3 px (14/14), en S, une ligne de 76 px par arrêt, étapes impaires à gauche (25 %), paires à droite (75 %). Étape faite : carré bleu nuit à liseré blanc « ✓ » (44 px) ; en cours : même carré en vert `--color-go` avec le numéro ; à venir : rond rouge numéroté (44 px) — la forme change, pas seulement la couleur. Plaque jaune « Examen blanc à l'étape 8 » (panneau danger 28 px, texte 800) au milieu de la route entre 7 et 8, soulignée quand elle devient un lien (« Examen blanc débloqué »).
- ✅ **Indice « prêt pour l'examen »** (`ReadinessCard`, M3.3 ; pas dans le prototype) : entre les tuiles et la courbe, sous le titre « PRÊT POUR L'EXAMEN ? » ; carte blanche (arrondi 20 px) : « 82 % » en Archivo Black 32 px suivi de « préparation » en gras, barre de 14 px (fond `--color-track`, remplissage `--color-progress`, décorative), phrase de moyenne ; puis trois ronds de 16 px (pleins = séries réussies, vides cerclés = manquantes : la forme double la couleur ; décoratifs) à côté de « 2 sur 3 séries différentes à 38/40 ou plus » en gras, liste à puces des séries qui comptent, puis la pastille verte « ✓ Prêt pour l'examen » avec sa phrase, ou « Encore N séries… ». Sans examen : une phrase dans la carte.
- ✅ **Courbe des scores** (`ScoreChart`, `ScoreChartPlot`, M3.1 ; pas dans le prototype) : sous le titre « VOS DERNIERS EXAMENS », carte blanche (arrondi 16 px) ; au-dessus, l'examen choisi : score en Archivo Black puis « Série 07 · date » ; dessin de 200 px de haut, chiffres 40 / 35 / 20 / 0 à gauche en gris secondaire (16 px), filets fins `--color-track` à 0, 20 et 40, ligne du seuil 1 px `--color-text-muted`, ligne des scores 2 px et points de 8 px (choisi : 12 px) en `--color-progress` (bleu nuit ; ciel en sombre) avec un liseré de la couleur de la carte, trait vertical clair et large sur l'examen choisi ; dessous, légende « —— Seuil de réussite : 35/40 ». Avec moins de 2 examens : une phrase à la place. Règles suivies : guide des graphiques (une seule série → pas de légende de série ; valeurs aussi dans la liste dessous).
- ✅ **Navigation libre** (chrono 30 min) : Précédente (contour) et Suivante (anthracite) côte à côte en bas (marge intérieure 16 px), l'un sous l'autre s'ils ne tiennent pas (texte agrandi sur petit écran, K-013) ; Terminer (vert) à la dernière question. Chrono au format minutes:secondes (« 29:41 »).
- ✅ **Réponse** (`AnswerOption`, vraie case à cocher cachée) : contour anthracite 2 px, fond blanc, arrondi 16 px, 52 px minimum ; lettre en Archivo Black, texte 17 px/700. **Cochée** : effet panneau — fond bleu nuit, liseré intérieur blanc, texte blanc, et une coche ✓ à droite.
- ✅ **Correction d'une réponse** (`CorrectionOption`) : cochée et juste = fond vert pâle, contour vert, ✓ ; cochée et fausse = fond rouge pâle, contour rouge, ✕ ; bonne réponse oubliée = contour vert **en pointillés**.
- ✅ **Numéro de question** (`QuestionNumber`) : rond blanc cerclé de rouge (7–8 px), chiffre en Archivo Black, comme un panneau de limitation de vitesse.
- ✅ **Chrono** : plaque jaune, chiffres en Archivo Black ; reste discret, ne clignote pas.
- ✅ **Barre de progression** : pilule de 12 px, fond `--color-track`.
- ✅ **Encadré « Pourquoi ? »** (correction) : fond sable sur l'écran crème, explication du cahier.
- **Panneau bleu** (étape, bloc important) : fond bleu nuit, liseré intérieur blanc de 3 px, arrondi 22 px.
- ✅ **Résultat** : verdict « Feu vert » (≥ 35) / « Feu orange » (30–34) / « Feu rouge » (< 30), validé le 2026-12-09 ; gros score, barre avec repère au seuil 35, bandeau de message couleur du feu, cases « fautes » et « sans réponse », puis le **conseil de la série** sur une plaque jaune (`--signal-yellow`, texte anthracite aussi en sombre, contraste 7,5:1 ; sur-titre en capitales espacées). Le prototype n'avait pas de place prévue pour ce conseil.
- ✅ **Panneau de question** (`SignImage`) : image sur cadre blanc à contour épais, 140 px de haut maximum ; texte alternatif neutre (« Panneau de la question »).
- ✅ **Liste des thèmes** (`ThemesPage`, prototype Themes.html) : une ligne blanche arrondie par thème, numéro dans un carré bleu nuit à liseré blanc (`ThemeNumber`, ton « panneau »), nom en 800 et nombre de questions en gris dessous (`ThemeRow`). Depuis M3.2 : taux « 74 % » en Archivo Black à droite du nom, barre de 6 px dessous (fond `--color-track`, remplissage `--color-progress`) ; les 2 points faibles ont une barre `--color-danger` et « Point faible » écrit en rouge gras après le nombre de questions (jamais la couleur seule) ; avant 5 réponses : « taux après 5 réponses (3 pour l'instant) » en gris. Une phrase grise sous l'introduction explique le pourcentage.
- ✅ **Écran d'entraînement** (prototype Entrainement.html) : barre du haut (`TrainingTopBar`) avec bouton ⏸, un segment par question (vert juste, rouge faux, gris à venir ; décoratif, le score est aussi écrit) et « 7/20 » ; sous-titre (`TrainingHeading`) : numéro de thème en carré rouge (`ThemeNumber` ton « signal »), « ENTRAÎNEMENT · THÈME 6 » en capitales et « Premiers secours · 5 bonnes sur 7 ». « VÉRIFIER » puis « QUESTION SUIVANTE » en bas, à portée du pouce.
- ✅ **Encadré « À retenir »** (`RememberPanel`) : panneau bleu nuit à liseré blanc après « Vérifier » : verdict « ✓ Bonne réponse » / « ✕ Mauvaise réponse » (icône + mot), puis l'explication du cahier précédée de « À retenir. ». Le focus s'y place pour que le verdict soit lu.
- ✅ **Fenêtre de pause** (`PauseSheet`, prototype Pause.html) : panneau en bas de l'écran (élément `<dialog>`), fond sable arrondi en haut, voile sombre sur la question (`--color-scrim`) ; en-tête bleu nuit « Séance en pause · Question 4 sur 20 », phrase rassurante, « Reprendre la séance » (go), « Recommencer depuis le début » (secondaire), lien souligné « Quitter la séance ». Échap = Reprendre.
- ✅ **Bilan d'entraînement** (`TrainingResultScreen`) : « Séance terminée », gros score « 15/20 », nombre d'erreurs ; pas de feu vert / rouge (le seuil 35/40 ne concerne que l'examen) ; « Voir la correction », « Nouvelle séance sur ce thème » (go), « Retour aux thèmes ».
- ✅ **Date d'examen** (`ExamDatePlate`, `ExamDateForm`, M3.4 ; prototype Profil.html et Inscription.html) : en haut de l'Accueil, sous « Examen en cours ». Plaque jaune `--signal-yellow` (arrondi 16 px), texte anthracite aussi en sombre (7,5:1), panneau triangulaire « danger » décoratif à gauche ; « Examen le 14 janvier » en 800, « Dans 36 jours · lieu » en 700, « Rythme conseillé : » en gras puis la phrase, mention en italique « Conseil de l'app, pas une règle officielle », lien souligné « Modifier » (44 px, contour de focus anthracite sur le jaune). Formulaire : carte `--color-surface` (arrondi 20 px), titre Archivo Black, libellés en 800, champs de 50 px à bord anthracite de 2 px (le calendrier du navigateur suit le thème de l'app), erreur en `--color-danger` précédée de « ✕ », boutons Enregistrer (action) et Annuler (secondaire), lien « Effacer ma date ».
- ✅ **Carte « Test de niveau »** (`LevelTestCard`, M2.4 ; pas dans le prototype) : `InfoPanel` en haut de l'Accueil (sous « Examen en cours »), sur-titre « TEST DE NIVEAU », titre « Faites le point », « 40 questions, 4 par thème… », bouton « go » Commencer le test ; si un test est en cours : « Test en cours : question 5 sur 40 » et « Reprendre le test ». En-tête des questions : « ? » dans le carré rouge, « TEST DE NIVEAU · 10 THÈMES ».
- ✅ **Bilan du test de niveau** (`LevelTestSummary`) : sous le score, `InfoPanel` « CONSEIL · Commencez par : Premiers secours · Votre score le plus bas : 0 bonne réponse sur 4 » avec « M'entraîner sur ce thème » (ou « Tous les thèmes sont acquis » → « Choisir une série ») ; puis « VOS THÈMES, DU PLUS FAIBLE AU PLUS FORT » en capitales sur filet épais et une ligne par thème : numéro (`ThemeNumber`), nom, score « 0/4 » en Archivo Black (lu « 0 bonne réponse sur 4 »), filet fin entre les lignes.
- ✅ **Cartes de révision** (`ReviewCard`, M2.2 et M2.3 ; pas dans le prototype) : « Mes erreurs » puis « À revoir aujourd'hui » (sur-titre « RÉPÉTITION ESPACÉE », « 5 questions reviennent aujourd'hui pour vérifier qu'elles sont acquises. », bouton Réviser) ; chacune n'apparaît que s'il y a à revoir. La séance « Révision espacée » a « ↻ » dans le carré rouge (glyphe d'une police de secours, un peu plus petit que les chiffres).
- ✅ **Carte « Mes erreurs »** (M2.2) : `InfoPanel` sous la carte « Entraînement en cours », sur-titre « À REVOIR », « 3 questions ratées. Chacune sort de la liste dès que vous la réussissez. », bouton « go » Réviser ; absente s'il n'y a rien à revoir. La séance de révision reprend l'écran d'entraînement avec « ! » dans le carré rouge et « RÉVISION DES ERREURS · Mes erreurs » ; son bilan propose « Nouvelle révision ».
- ✅ **Carte « Entraînement en cours »** (`CurrentTrainingCard`) : `InfoPanel` en haut de l'écran Thèmes, « Question 4 sur 20 », Reprendre / Abandonner.
- ✅ **Repères et conseils** (`GuidePage`, `GuideCard`, M4.1 ; pas dans le prototype) : titre en Archivo Black, une phrase d'intro ; « REPÈRES ESSENTIELS » (petit titre de section) avec sa note grise « À relire entre les séries… », puis une carte blanche par fiche (arrondi 16 px, titre 18 px/800, texte 16 px) ; « CONSEILS DU CAHIER » avec la note grise sur le score automatique, puis les 5 conseils numérotés « 1. Travailler en conditions d'examen ». Liens d'accès : bouton secondaire « Repères et conseils » sur l'Accueil ; bouton-lien « Relire les Repères essentiels » sous le bilan d'examen (couleur du texte, centré) et sur la plaque jaune la veille (anthracite, comme « Modifier »).
- ✅ **Lexique des panneaux** (`SignLexiconPage`, `SignCard`, M4.2 ; pas dans le prototype) : bouton-lien « Retour à Repères et conseils » en haut, titre, intro, note grise sur l'origine des familles ; champ de recherche comme le formulaire de date (50 px, bord anthracite ; la croix « effacer » suit le thème de l'app), nombre de panneaux trouvés en gras ; une famille par petit titre de section ; carte blanche par panneau : dessin dans un cadre blanc de 72 px (blanc aussi en sombre, comme `SignImage`), nom en 18 px/800, explication dessous. Image décorative (texte alternatif vide) car le nom est écrit à côté. Accès : bouton secondaire « Lexique des panneaux » sous l'intro de Repères et conseils, suivi de « Sources et limites » (M4.3).
- ✅ **Sources et limites** (`SourcesPage`, M4.3 ; pas dans le prototype) : titre, avertissement sur plaque jaune `--signal-yellow` (texte anthracite 700, ⚠ décoratif), « RÉFÉRENCES RÉGLEMENTAIRES ET PÉDAGOGIQUES » puis les 9 sources « Service Public • vitesse au volant ↗ », phrase grise sur les liens des corrections, « LIMITES » et la note du cahier.
- ✅ **Lien vers un nouvel onglet** (`NewTabLink`) : texte 800 souligné (décalage 4 px), couleur du texte autour, flèche ↗ décorative ; en bloc dans la ligne avec 10 px en haut et en bas (44 px au moins), un nom long passe à la ligne avec sa flèche.
- ✅ **Signaler une erreur** (`ReportErrorLink`, M4.4) : bouton-lien « Signaler une erreur » (`.text-button`, couleur du texte autour, aligné à gauche) sous la ligne de source, dans la carte de correction et dans « À retenir » (blanc sur le panneau bleu) ; caché tant que l'adresse de réception n'est pas renseignée.
- ✅ **Avertissement de l'Accueil** : dernière ligne de l'Accueil, en gris, « Cette app n'est pas une banque officielle et les règles peuvent évoluer. » suivi du bouton-lien « Sources et limites » (couleur du texte, sans marge intérieure).
- **Écran d'examen** : sans en-tête ni onglets, fond crème ; bouton ✕ « Quitter » à la place de la pause du prototype (pas de pause en mode examen fidèle).

## Ton des textes
D'après le prototype : vouvoiement ; boutons à l'infinitif ou à la 1re personne (« Je vérifie ») ; écriture inclusive au point médian sur les mots courts (« prêt·e ») ; pas d'emoji ; métaphores routières (« Feu vert ! »).

## Iconographie et images
- **Panneaux** : 30 dessins découpés du PDF du cahier, PNG transparents (≈ 180 px de côté, rendus à 4× pour rester nets sur mobile). Dossier `public/images/panneaux/`, un fichier par question (`Q0002.png`). Planche de contrôle : `Docs/Design/panneaux-planche.png`.
- **Schémas** (M4.5, `QuestionIllustration`) : 9 SVG faits pour l'app, format 320 × 200 (16/10), coins arrondis 16 px, 320 px de large au plus. Couleurs fixes reprises de la charte : route `#5b5e6b`, bas-côtés `#e3dacb`, lignes blanches, ciel `--brand-sky`, ma voiture bleu nuit `--brand-navy` à liseré blanc, autres voitures grises, cycliste jaune `--signal-yellow` ; voyants rouge vif `#ff5a4f` sur tableau de bord anthracite. Ni texte ni flèche de manœuvre. Pas de photos (choix du 2026-12-10). Chaque image est créditée dans `Docs/CREDITS.md` et dans l'app.
- ✅ **Crédits des images** : dernière partie de l'écran Sources et limites, petit titre « CRÉDITS DES IMAGES » puis une liste à puces (panneaux du cahier, schémas de l'app).
- ✅ **Icône de l'app** (M5.2, choix de l'utilisateur) : panneau bleu nuit `--brand-navy` à liseré blanc, « CT » en lettres blanches dessinées (formes géométriques très grasses, dans l'esprit d'Archivo Black, sans police). Trois variantes (`tools/icons/`) : standard aux coins arrondis et fond transparent (Android, ordinateur, onglet) ; iPhone en carré plein, l'iPhone arrondissant lui-même ; « adaptable » Android sans liseré, lettres dans le cercle central de 80 %. Couleur d'ouverture et de barre système : sable `#F1E5D1`.
- ✅ **Aide « Installer l'app »** (Réglages, M5.2) : petit titre de section, phrase d'explication, puis pour iPhone et Android un sous-titre 17 px/800 et les étapes en liste numérotée ; phrase grise de prudence sur les noms des menus.
- Les panneaux ont un fond transparent : en mode sombre, prévoir une pastille claire derrière, car leurs bords blancs ou noirs doivent rester visibles.

## Animations
Sobres et courtes, jamais pendant la lecture d'une question. Respecter le réglage « réduire les animations » du téléphone.

## Barre du haut du téléphone
App installée : la barre prend la couleur du fond de l'écran (`--color-background` : sable en clair, `#1e1f27` en sombre), mise à jour à chaque changement de thème (audit n°04). Le manifest garde le sable pour l'écran d'ouverture.

## Accessibilité
Objectif WCAG AA (M5.3) : contrastes, parcours complet au clavier, lecteur d'écran, texte alternatif pour chaque image (la signification du panneau ne doit pas être donnée dans le texte alternatif pendant un examen), taille du texte réglable.

Vérifié le 2026-12-10 (M5.3) : tous les textes au contraste AA en clair et en sombre. **Contour clavier** : 3 px `--color-focus` (bleu nuit en clair, ciel en sombre), décalé de 2 px ; **blanc à l'intérieur des panneaux bleu nuit** (classe `.navy-panel` : `InfoPanel`, `RememberPanel`), où le bleu nuit serait invisible ; contraste d'au moins 3:1 avec le fond autour, partout. Titre d'onglet par écran : « Séries · Code Training » (« Code Training » seul pour l'Accueil).

## Fichiers de Docs/Design/
| Fichier | Contenu |
|---|---|
| `panneaux-planche.png` | Planche des 30 panneaux découpés du PDF, avec leur identifiant de question |
| `prototype-planche-1.png` | Prototype direction 6 : Inscription, Parcours, Examens, Question, Pause |
| `prototype-planche-2.png` | Prototype direction 6 : Résultat, Correction, Thèmes, Entraînement, Profil |
| `app-m0.4-question.png`, `app-m0.4-panneau.png`, `app-m0.4-resultat.png`, `app-m0.4-correction.png` | Série 01 passée en entier (M0.4), mode clair |
| `app-m0.4-sombre.png` | Question, résultat et correction en mode sombre |
| `app-m0.3-clair.png`, `app-m0.3-sombre.png` | L'app après M0.3 (accueil et liste des séries, largeur téléphone), mode clair et sombre |
