# Plan de développement — Code Training

Dernière mise à jour : 2026-12-10

## Vue d'ensemble
| Milestone | Objectif | Fonctionnalités | Avancement | Audit | Statut |
|---|---|---|---|---|---|
| M0 | Fondations et prototype | F-001, F-003 à F-007, F-030, F-031, F-033, F-036 | 4/4 | 🔍 | ✅ |
| M1 | Examens complets | F-001, F-002, F-004, F-007 à F-010, F-015, F-016, F-026 | 5/5 | | ✅ |
| M2 | Entraînement | F-011 à F-014, F-050 | 4/4 | 🔍 | ✅ |
| M3 | Progression | F-017 à F-020, F-049, F-051 | 5/5 | | ✅ |
| M4 | Pédagogie et médias | F-021 à F-024, F-034, F-035, F-045 (F-025 reportée en M7) | 4/4 | | ✅ |
| M5 | Confort, PWA, accessibilité | F-037 à F-042 | 3/3 | | ✅ |
| M6 | Mise en ligne | F-043, F-044 | 2/2 | 🔍 | ✅ |
| M7 | Plus tard | F-025, F-027 à F-029, F-032, F-046 à F-048, F-052 | — | | 📝 |

Statuts : 📝 À faire · 🚧 En cours · ✅ Fait

Règle de travail : on s'arrête après chaque sous-étape pour la valider ensemble avant de passer à la suivante.

---

## M0 — Fondations et prototype
**Objectif** : disposer des données du cahier, d'un style choisi et d'un premier prototype cliquable de la Série 01, utilisable sur téléphone.

### M0.1 — Extraction des questions du PDF · ✅
- **Fonctionnalités** : F-030, F-031, F-033 (images)
- **Tâches** :
  - [x] Extraire le texte du PDF en respectant l'ordre visuel des lignes (`tools/extract_pdf.swift`)
  - [x] Construire la banque de questions et les 80 séries (`tools/parse.mjs`)
  - [x] Classer les questions dans les 10 thèmes (`tools/themes.mjs`)
  - [x] Découper les 30 dessins de panneaux (`tools/crop_signs.swift`)
  - [x] Vérifier l'extraction et produire le rapport (`tools/out/rapport.md`)
- **Critère de fin** : 80 séries × 40 questions lues, 0 anomalie, comparaison avec le texte brut du PDF sans erreur de contenu.
- **Terminée le** : 2026-12-09

### M0.2 — Maquettes de style · ✅
- **Fonctionnalités** : F-036
- **Note (2026-12-09)** : l'utilisateur prépare un prototype avec Claude Design et l'enverra une fois prêt ; il remplace les propositions de maquettes.
- **Tâches** :
  - [x] Recevoir le prototype Claude Design de l'utilisateur (`Ressources/Code Training Prototype/`, direction n° 6, 10 écrans)
  - [x] En tirer les couleurs, polices et composants, et les noter dans DESIGN.md (planches dans `Docs/Design/prototype-planche-*.png`)
- **Critère de fin** : une direction visuelle choisie par l'utilisateur et décrite dans DESIGN.md.
- **Terminée le** : 2026-12-09

### M0.3 — Socle de l'application · ✅
- **Fonctionnalités** : F-036
- **Tâches** :
  - [x] Créer le projet Vite + React + TypeScript (Vite 8, React 19, TypeScript 7, React Router 8)
  - [x] Charger les données de `src/data/` avec leurs types (`src/types/content.ts`, `src/lib/content.ts`)
  - [x] Mettre en place les écrans et la navigation : accueil, liste des séries, examen (provisoire), page introuvable
  - [x] Appliquer les couleurs et polices du prototype (direction 6) : variables dans `src/styles/global.css`, en-tête « CODE TRAINING », onglets en bas, boutons et cartes à contour épais, clair et sombre
  - [x] Rendre l'app accessible sur le téléphone (`npm run dev` ouvre l'app sur le Wi-Fi local)
- **Vérifié** : `npm run build` sans erreur ni avertissement ; lint et mise en forme propres ; les 3 200 questions des séries s'affichent avec les bonnes lettres de réponse ; contrastes AA vérifiés (vert assombri à #29724f) ; captures téléphone clair et sombre dans `Docs/Design/app-m0.3-*.png`.
- **Validé** par l'utilisateur sur son téléphone (2026-12-09).
- **Critère de fin** : `npm run dev` affiche l'accueil sur ordinateur et téléphone, `npm run build` passe sans erreur.
- **Terminée le** : 2026-12-09

### M0.4 — Prototype : Série 01 · ✅
- **Fonctionnalités** : F-001, F-003, F-004 (20 s), F-005, F-006, F-007, F-033
- **Tâches** :
  - [x] Écran question : énoncé, image éventuelle, 4 réponses à cocher, bouton Valider, bouton Quitter (avec confirmation)
  - [x] Chrono de 20 s par question, validation automatique, pas de retour arrière
  - [x] Écran résultat : score sur 40, verdict Feu vert / orange / rouge, fautes et questions sans réponse
  - [x] Écran correction : réponses données, bonnes réponses, explications ; filtre « Erreurs / Toutes »
- **Vérifié** (2026-12-09) : contrôle de la logique sur la Série 01 avec le corrigé du PDF (11 cas, tous bons) ; Série 01 passée en entier dans Chrome au format téléphone, en clair et en sombre, avec 3 erreurs volontaires (une fausse, une laissée au chrono, une incomplète) → 37/40, « 3 erreurs » en correction ; contrastes AA ; build, lint et mise en forme propres. Captures : `Docs/Design/app-m0.4-*.png`.
- **Validé** par l'utilisateur sur son téléphone (2026-12-09). Non testé : VoiceOver (lecteur d'écran), reporté à M5.3.
- **Critère de fin** : la Série 01 se passe en entier sur téléphone ; le score correspond à un calcul fait à la main depuis le corrigé.
- **Terminée le** : 2026-12-09

**Critères de fin de la milestone**
- [x] Données extraites et vérifiées
- [x] Style choisi (prototype Claude Design, direction 6)
- [x] Prototype validé par l'utilisateur sur son téléphone

🔍 **Audit de code en fin de milestone** (skill `code-audit`) : fait le 2026-12-09, voir `Docs/Audit/AUDIT_01.md` (0 critique, 4 importants, 18 mineurs). Plan de nettoyage : lots 1 (bugs), 2 (code mort) et 3 (doublons) appliqués le 2026-12-09 ; lots 4 et 5 appliqués pour l'app (écrans découpés, CLA-04, COM-01 à COM-03) le 2026-12-09 ; reste pour les outils `tools/` (TAI-01, CLA-01, CLA-02, CLA-03, CLA-05), à faire à la prochaine modification de l'extraction ; BUG-01 résolu en M1.2 le 2026-12-09 (reprise d'examen, KNOWLEDGES K-006).

**Terminée le** : 2026-12-09

---

## M1 — Examens complets
**Objectif** : passer n'importe quelle série ou un examen aléatoire, avec les trois chronos, et retrouver ses résultats.
**Dépend de** : M0
**Fonctionnalités** : F-001, F-002, F-004, F-007 à F-010, F-015, F-016, F-026

### M1.1 — Liste des 80 séries · ✅
- **Fonctionnalités** : F-001
- **Tâches** :
  - [x] Écran de choix d'une série (fait en M0.3, style de la direction 6)
  - [x] Lancement de n'importe quelle série
  - [x] Contrôle automatique `npm run check` (`tools/check.mjs`) : logique d'examen + 80 séries comparées au PDF
- **Vérifié** (2026-12-09) : `npm run check` — les 3 200 questions affichées par l'app ont le même énoncé, le même ordre de réponses et les mêmes bonnes réponses que le PDF ; le contrôle détecte bien une altération volontaire. Navigateur au format téléphone : 80 cartes dans la liste ; Séries 01, 40 et 80 ouvertes depuis la liste, chacune sur sa propre 1re question.
- **Remarque** : le prototype n'a pas d'écran « liste des séries » ; son écran Examens (« Nouvel examen » + historique) correspond à M1.4 et M1.5.
- **Critère de fin** : les 80 séries se lancent et affichent leurs propres questions, dans l'ordre du cahier.
- **Terminée le** : 2026-12-09

### M1.2 — Moteur d'examen complet · ✅
- **Fonctionnalités** : F-004, F-009, F-010
- **Tâches** :
  - [x] Chrono au choix : 20 s par question, 30 min au total (navigation libre), sans chrono — choisi sur un écran « Prêt ? » avant l'examen, dernier choix retenu
  - [x] Reprise d'un examen interrompu — carte « Examen en cours » (Reprendre / Abandonner) sur l'Accueil et la liste des séries ; rouvrir la série reprend l'examen ; corrige BUG-01 (geste retour)
  - [x] Abandon avec confirmation — bouton ✕ pendant l'examen, « Abandonner » sur la carte, et confirmation avant de commencer une autre série
  - [x] Gestion de la mise en veille et du changement d'onglet pendant le chrono (heure limite, voir ARCHITECTURE.md)
- **Choix de l'utilisateur** (2026-12-09) : écran « Prêt ? » ; carte « Examen en cours » ; en 20 s, la question interrompue repart à 20 s pleines ; « sans chrono » se déroule comme le jour J (pas de retour).
- **Vérifié** (2026-12-09) : `npm run check` (27 contrôles, dont les 3 chronos, la reprise et un enregistrement abîmé). Navigateur au format téléphone, clair et sombre : choix du chrono, 30 min avec Précédente / Suivante et réponse gardée, Terminer → résultat ; rechargement en 30 min (temps conservé) et en 20 s (question en cours, 20 s pleines) ; geste retour à la question 3 → carte sur la liste, puis reprise à la question 3 ; abandon depuis la carte et depuis ✕ ; sans chrono : pas de chrono affiché.
- **Non testé** : sur un vrai téléphone (veille réelle, app fermée depuis le sélecteur d'apps) ; parcours au clavier des nouveaux écrans.
- **Critère de fin** : les trois modes fonctionnent ; fermer puis rouvrir l'app propose de reprendre l'examen en cours.
- **Terminée le** : 2026-12-09

### M1.3 — Résultats et correction · ✅
- **Fonctionnalités** : F-007, F-008
- **Tâches** :
  - [x] Correction filtrable (toutes, erreurs seulement) — déjà faite en M0.4 (filtre masqué s'il n'y a aucune erreur, K-005)
  - [x] Conseil de fin de série — plaque jaune « Conseil de la série » sur l'écran Résultat, sous les fautes
  - [x] Contrôle automatique : les 80 conseils de l'app comparés au PDF
- **Vérifié** (2026-12-09) : `npm run check` (les 80 conseils conformes au PDF ; un conseil modifié dans une copie du texte du PDF est bien détecté, Série 02). Navigateur au format téléphone, clair et sombre : Série 03 jouée jusqu'au bout → conseil « Calculer la distance avec la vitesse divisée par 3,6. » (identique au cahier) ; correction : 40 cartes, chacune avec ses 4 réponses et l'explication, et les 2 panneaux vus pendant l'examen. Contraste du texte sur la plaque jaune : 7,5:1.
- **Remarque** : revoir la correction d'un examen passé depuis l'historique se fait en M1.5.
- **Critère de fin** : chaque question de la correction montre la réponse donnée, la bonne réponse, l'explication et l'image.
- **Terminée le** : 2026-12-09

### M1.4 — Examen aléatoire · ✅
- **Fonctionnalités** : F-002
- **Tâches** :
  - [x] Tirage de 40 questions sans doublon, 4 par thème (`src/lib/randomExam.ts`)
  - [x] Ordre des réponses mélangé (aucune réponse de la banque ne renvoie à une autre : vérifié)
  - [x] Accès : carte « Nouvel examen » en haut de la liste des séries, bouton « Examen aléatoire » sur l'Accueil ; écran « Prêt ? » et reprise comme pour une série
- **Choix de l'utilisateur** (2026-12-09) : carte « Nouvel examen » + bouton sur l'Accueil ; thèmes mélangés dans l'ordre des questions.
- **Vérifié** (2026-12-09) : `npm run check` (37 contrôles) : 10 tirages de suite, chacun de 40 questions différentes, 4 par thème, tous différents ; réponses dans l'ordre d'origine 16 fois sur 400 (hasard attendu : 1 sur 24) ; un tirage faussé avec un doublon est bien détecté ; reprise d'un examen aléatoire et enregistrements incohérents ignorés. Navigateur au format téléphone, clair et sombre : carte → « Prêt ? » « Examen aléatoire » → question 4 → rechargement : même question, mêmes réponses dans le même ordre ; carte « Examen en cours · Examen aléatoire » sur l'Accueil ; fin → résultat « Examen aléatoire » sans conseil ; correction « Correction · Examen aléatoire » ; deux nouveaux tirages commencent par des questions différentes. Parcours M1.2 rejoué : inchangé.
- **Remarques** : un examen aléatoire n'a pas de conseil de fin de série (le cahier n'en donne que par série). Pendant qu'un examen aléatoire est en cours, « Nouvel examen » le reprend : pour en tirer un autre, l'abandonner d'abord. Le format d'enregistrement de l'examen en cours a changé (version 2) : un examen commencé avant cette étape n'est plus proposé à la reprise.
- **Critère de fin** : 10 tirages de suite donnent 40 questions différentes, réparties par thème.
- **Terminée le** : 2026-12-09

### M1.5 — Historique sur l'appareil · ✅
- **Fonctionnalités** : F-015, F-016, F-026
- **Tâches** :
  - [x] Enregistrer chaque examen dans le navigateur (IndexedDB, via `idb-keyval` 6.3.0) — une fiche par examen terminé, réponses en lettres de la banque
  - [x] Écran historique (onglet « Historique » : examens passés, meilleur score, liste), revoir le résultat et la correction d'un examen passé
  - [x] Badges sur la liste des séries : vert « ✓ 37/40 » (réussie au moins une fois), neutre « Faite · 31/40 »
- **Choix de l'utilisateur** (2026-12-09) : `idb-keyval` ; nouvel onglet « Historique » ; badge avec le meilleur score.
- **Vérifié** (2026-12-09) : `npm run check` (43 contrôles, dont heures de début et de fin, fiche d'un examen de série et d'un examen aléatoire avec réponses en lettres de la banque, correction revue identique, meilleurs résultats). Navigateur au format téléphone, clair et sombre : historique vide → message ; Série 01 parfaite, Série 02 ratée, examen aléatoire terminé en 30 min → 3 lignes, tuiles « 3 examens passés » et « meilleur score 40 » ; badges S01 « ✓ 40/40 » et S02 « Faite · 3/40 », lus en phrase complète par les lecteurs d'écran ; tout est encore là après rechargement **et après fermeture puis réouverture du navigateur** ; un examen revu affiche son résultat, son conseil et ses 40 cartes de correction, puis revient à l'historique ; adresse inconnue → message. Contrastes des pastilles ≥ 4,5:1 (clair et sombre). Parcours M1.2 et M1.4 rejoués : inchangés.
- **Remarques** : le format de l'examen en cours passe en version 3 (heure de début) : un examen commencé avant cette étape n'est plus proposé à la reprise. La durée d'un examen n'est pas affichée (elle compterait les interruptions). Le navigateur peut effacer ses données s'il manque de place : demander un stockage « persistant » est prévu avec le hors-ligne (M5.2).
- **Non testé** : sur un vrai téléphone.
- **Critère de fin** : après rechargement de la page, l'historique et les badges sont toujours là.
- **Terminée le** : 2026-12-09

**Critères de fin de la milestone**
- [x] Toutes les séries et l'examen aléatoire fonctionnent avec les trois chronos
- [x] L'historique survit à la fermeture de l'app

**Risques**
- Chrono fiable sur mobile (mise en veille, onglet en arrière-plan) : traité par l'heure limite (M1.2) ; à confirmer sur un vrai téléphone.

**Terminée le** : 2026-12-09

---

## M2 — Entraînement
**Objectif** : réviser de façon ciblée, au-delà des examens blancs.
**Dépend de** : M1
**Fonctionnalités** : F-011 à F-014, F-050

### M2.1 — Entraînement par thème · ✅
- **Fonctionnalités** : F-011, F-050
- **Tâches** :
  - [x] Choix d'un thème (nouvel onglet « Thèmes », 10 thèmes numérotés), séances de 20 questions tirées dans le thème, réponses mélangées
  - [x] Pause possible (en entraînement seulement) : fenêtre en bas de l'écran avec Reprendre / Recommencer depuis le début / Quitter ; la séance quittée est proposée sur l'écran Thèmes (carte « Entraînement en cours »)
  - [x] Correction après chaque question (« Vérifier » → juste / faux, réponses corrigées, encadré « À retenir », « Question suivante »), puis bilan et correction complète
  - [x] Séances terminées rangées dans l'historique avec l'étiquette « Entraînement »
- **Choix de l'utilisateur** (2026-12-09) : les questions **jamais vues d'abord** (complétées au hasard par des questions déjà vues) ; fenêtre pause + reprise ; entraînements dans l'historique avec une étiquette, les tuiles « examens passés » et « meilleur score » ne comptant que les examens.
- **Vérifié** (2026-12-09) : `npm run check` (47 contrôles, dont : 10 thèmes de 27 à 113 questions ; tirage valide sur chaque thème, questions jamais vues incluses ; déroulé Vérifier / correction / suivante / bilan / recommencer ; reprise et 8 enregistrements abîmés ignorés ; fiche « entraînement » jamais « réussie » ; badges et meilleur score sans les entraînements). Contre-essai : la règle « jamais vues d'abord » volontairement inversée est détectée. Navigateur au format téléphone, clair et sombre : écran Thèmes ; séance Premiers secours (« Vérifier » inactif sans réponse, verdict et « À retenir », focus sur le verdict) ; pause → Reprendre, Échap, Quitter → carte → Reprendre à la même question avec la case cochée ; rechargement en pleine correction ; Recommencer refusé puis accepté ; 20 questions → bilan → correction (erreurs / toutes) ; nouvelle séance : les 10 questions encore jamais vues du thème (30 questions) sont toutes tirées ; lancer un autre thème demande confirmation ; historique (ligne « Entraînement », tuiles à 0) et séance revue ; geste « retour » du navigateur pendant une séance → carte, puis « avancer » → même question ; les 10 thèmes se lancent ; thème inconnu → message ; aucune erreur dans la console. Parcours M1.2, M1.4, M1.5 et geste retour de l'examen rejoués : inchangés.
- **Remarques** : une seule séance d'entraînement à la fois (indépendante de l'examen en cours). Taper directement l'adresse d'un autre thème remplace la séance en cours sans demander (la confirmation est sur l'écran Thèmes, `TrainingLink`). Le pourcentage de réussite par thème arrive en M3.2.
- **Non testé** : sur un vrai téléphone ; parcours complet au clavier et avec VoiceOver.
- **Critère de fin** : on peut s'entraîner sur chacun des 10 thèmes avec correction immédiate.
- **Terminée le** : 2026-12-09

### M2.2 — Révision des erreurs · ✅
- **Fonctionnalités** : F-012
- **Tâches** :
  - [x] Liste des questions ratées, tous modes confondus : questions dont la **dernière** réponse était fausse ou vide (examen de série, aléatoire, entraînement, révision)
  - [x] Une question sort de la liste après avoir été réussie ; ratée de nouveau, elle revient
  - [x] Carte « Mes erreurs » en haut de l'écran Thèmes (nombre de questions ratées, « Réviser ») ; séance de révision de 20 questions au plus, au même déroulé que l'entraînement (correction immédiate, pause, bilan, historique)
- **Choix de l'utilisateur** (2026-12-09) : carte en haut de l'écran Thèmes ; sortie de la liste dès la première réussite ; séance comme l'entraînement.
- **Vérifié** (2026-12-09) : `npm run check` (51 contrôles, dont : la dernière réponse l'emporte, réponse vide = erreur, fiches dans le désordre ; 20 questions ratées entrent puis sortent une fois réussies ; tirage de révision 25 → 20, 3 → 3, aucune → vide ; séance de révision en cours reprise ; ancien format de séance ignoré). Contre-essai : le tri par date des réponses volontairement retiré est détecté. Navigateur au format téléphone, clair et sombre : sans historique, pas de carte et « Aucune erreur à revoir » ; Série 01 à 37/40 (3 erreurs) → carte « 3 questions ratées » ; révision (en-tête « ! · Révision des erreurs ») 2 justes et 1 fausse → bilan 2/3, carte « 1 question ratée » ; avec un entraînement de thème en cours, « Réviser » demande confirmation (refus puis accord) ; pause → Quitter → carte « Révision des erreurs · Question 1 sur 1 » → Reprendre ; dernière question réussie → « Nouvelle révision » affiche « Aucune erreur à revoir » et la carte disparaît ; historique : deux lignes « Révision des erreurs », séance revue ; aucune erreur dans la console. Parcours M1.2, M1.5 et M2.1 rejoués : inchangés.
- **Remarques** : une réponse ne compte qu'une fois la séance terminée (une révision quittée en cours ne retire rien de la liste). Le format de la séance en cours passe en version 2 (`topic`) : une séance d'entraînement commencée avant cette étape n'est plus proposée à la reprise. Le retour espacé des questions est prévu en M2.3.
- **Non testé** : sur un vrai téléphone ; parcours au clavier et avec VoiceOver.
- **Critère de fin** : une question ratée en examen apparaît dans la révision, puis disparaît une fois réussie.
- **Terminée le** : 2026-12-09

### M2.3 — Répétition espacée · ✅
- **Fonctionnalités** : F-013
- **Tâches** :
  - [x] Calcul de la prochaine date de révision de chaque question ratée au moins une fois (méthode des boîtes de Leitner, `src/lib/spacedReview.ts`) : réussie → rappel après 1, 3, 7, 15 puis 30 jours ; 5 rappels réussis de suite → maîtrisée ; ratée → retour dans « Mes erreurs » et calendrier au début ; réussie avant sa date → sans effet
  - [x] Séance « à revoir aujourd'hui » : carte « À revoir aujourd'hui » sous « Mes erreurs » sur l'écran Thèmes, séance de 20 questions au plus au même déroulé que l'entraînement
- **Choix de l'utilisateur** (2026-12-09) : délais 1, 3, 7, 15, 30 jours ; seulement les questions ratées au moins une fois ; une 2e carte, « Mes erreurs » inchangée.
- **Vérifié** (2026-12-09) : `npm run check` (55 contrôles, dont : parcours complet d'une question — ratée, réussie, réussite avant la date sans effet, rappels à 3, 7, 15 et 30 jours, maîtrisée — ; échec au rappel → retour dans « Mes erreurs » ; question jamais ratée non suivie ; sujets de séance et reprise d'une séance « à revoir »). Contre-essai : la règle « réussie avant la date, sans effet » volontairement retirée est détectée. Navigateur au format téléphone, clair et sombre : sans historique, pas de carte et « Rien à revoir aujourd'hui » ; deux séances simulées dans l'historique (4 questions ratées il y a 10 jours, réussies il y a 9 jours) → carte « 4 questions reviennent aujourd'hui » ; séance « Révision espacée » (en-tête « ↻ ») : 3 justes, 1 fausse → bilan 3/4 ; calendrier recalculé par l'app : les 3 réussies reviennent dans 3 jours, la ratée est dans « Mes erreurs » (carte « 1 question ratée ») ; « Nouvelle révision » → « Rien à revoir aujourd'hui » ; historique : ligne « Révision espacée » ; aucune erreur dans la console. Parcours M1.5, M2.1 et M2.2 rejoués : inchangés.
- **Remarques** : les dates de rappel se comptent en jours du calendrier, à l'heure de l'appareil (une question réussie à 23 h revient dès le lendemain à 0 h). Rien n'est enregistré à part : le calendrier est recalculé depuis l'historique à chaque ouverture de l'écran Thèmes. Le passage réel des jours n'a pas pu être attendu : il a été simulé (séances datées dans le passé, et heures choisies dans les contrôles).
- **Non testé** : sur un vrai téléphone ; parcours au clavier et avec VoiceOver.
- **Critère de fin** : une question réussie revient plus tard, une question ratée revient plus tôt.
- **Terminée le** : 2026-12-09

### M2.4 — Test de niveau · ✅
- **Fonctionnalités** : F-014
- **Tâches** :
  - [x] Test couvrant les 10 thèmes : 40 questions, 4 par thème (même tirage que l'examen aléatoire), au déroulé de l'entraînement (correction après chaque question, pause, sans chrono) ; carte « Test de niveau · Faites le point » sur l'Accueil, qui propose aussi de reprendre un test quitté
  - [x] Recommandation de départ : au bilan, « Commencez par : <thème le plus faible> » avec « M'entraîner sur ce thème », puis les 10 thèmes du plus faible au plus fort ; sans aucune erreur, conseil de passer un examen blanc. Bilan revu depuis l'historique (« Test de niveau »)
- **Choix de l'utilisateur** (2026-12-09) : 40 questions, 4 par thème ; déroulé comme l'entraînement ; carte sur l'Accueil ; score par thème + conseil.
- **Corrigé en cours de route** (2026-12-09, avec l'accord de l'utilisateur) : six sur-titres en capitales s'affichaient en 13 px au lieu de 16 px (KNOWLEDGES K-008) ; le bouton du conseil restait sur le bilan et enregistrait une fausse séance (K-007).
- **Vérifié** (2026-12-09) : `npm run check` (57 contrôles, dont : 40 questions, thèmes triés du plus faible au plus fort avec égalités dans l'ordre de l'épreuve, conseil = thème le plus faible ; tout juste → pas de thème faible ; adresse « test-niveau »). Contre-essai : tri des thèmes volontairement inversé détecté. Navigateur au format téléphone, clair et sombre : carte de l'Accueil ; test (en-tête « ? · Test de niveau · 10 thèmes ») ; pause « vous pourrez le reprendre depuis l'Accueil » → Quitter → Accueil « Test en cours : question 5 sur 40 » → Reprendre le test à la question 5 ; 40 questions dont les 4 de Premiers secours ratées exprès → 36/40, « Commencez par : Premiers secours », thèmes triés (Premiers secours 0/4, puis les autres 4/4), score lu en phrase complète ; correction avec « Retour à l'accueil » ; « M'entraîner sur ce thème » → entraînement Premiers secours, question 1 sur 20 ; carte « Mes erreurs » à 4 questions ; historique : une seule ligne « Test de niveau », bilan revu avec le conseil ; aucun texte sous 16 px sur les écrans visités ; aucune erreur dans la console. Parcours M1.2 à M1.5 et M2.1 à M2.3 rejoués : inchangés.
- **Remarques** : le test compte comme un entraînement : ses questions ratées vont dans « Mes erreurs », et il apparaît dans l'historique avec l'étiquette « Entraînement ». À égalité, le thème conseillé est le premier dans l'ordre de l'épreuve.
- **Non testé** : sur un vrai téléphone ; parcours au clavier et avec VoiceOver.
- **Critère de fin** : à la fin du test, l'app propose un point de départ selon les thèmes faibles.
- **Terminée le** : 2026-12-09

**Critères de fin de la milestone**
- [x] Les quatre modes d'entraînement fonctionnent et alimentent la même progression (thème, révision des erreurs, répétition espacée, test de niveau : tous rangés dans l'historique, d'où sont recalculées les erreurs et les dates de rappel)

🔍 **Audit de code en fin de milestone** (skill `code-audit`) : fait le 2026-12-09, voir `Docs/Audit/AUDIT_02.md` (0 critique, 1 important, 12 mineurs). Plan de nettoyage appliqué en entier le 2026-12-09, à la demande de l'utilisateur : lot 1 (BUG-01, séance en pause remplacée sans avertissement : KNOWLEDGES K-009 ; FAC-01), lot 3 (DUP-01 à DUP-04, FAC-02), lot 4 (TAI-02 ; TAI-01 : exception notée dans CLAUDE.md, option recommandée), lot 5 (COM-01, CLA-01 à CLA-03). Vérifié : build, lint, `npm run check` (59 contrôles, dont 2 nouveaux avec contre-essai), parcours M1.2 à M1.5 et M2.1 à M2.4 rejoués dans le navigateur (inchangés), nouvel écran de choix essayé en clair et en sombre. Restent ouverts, comme prévu, les points `tools/` de l'audit n°01 (TAI-01, CLA-01, CLA-02, CLA-03, CLA-05).

**Terminée le** : 2026-12-09

---

## M3 — Progression
**Objectif** : montrer à l'utilisateur où il en est et quand il sera prêt.
**Dépend de** : M1, M2
**Fonctionnalités** : F-017 à F-020, F-049, F-051

### M3.1 — Tableau de bord et courbe · ✅
- **Fonctionnalités** : F-017, F-051
- **Tâches** :
  - [x] Quatre tuiles en tête de l'Historique : examens passés, dernier score, meilleur score, jours de suite
  - [x] Courbe des 20 derniers examens (sur 40, avec la ligne du seuil de 35), dessinée en SVG sans bibliothèque ; l'examen choisi (le dernier par défaut) s'affiche au-dessus : toucher / glisser / survoler, ou flèches au clavier
  - [x] Jours de suite : un jour compte avec au moins un examen ou une séance terminés ; la série tient tant que le dernier jour est aujourd'hui ou hier
- **Choix de l'utilisateur** (2026-12-09) : en haut de l'Historique ; examens seulement, sur 40 ; les 20 derniers ; jours comptés avec examen ou séance.
- **Vérifié** (2026-12-09) : `npm run check` (61 contrôles, dont : courbe = 20 derniers examens, entraînements exclus, ordre chronologique ; jours de suite sur 5 jours avec le passage à l'heure d'été, gardés le lendemain, 0 après un jour vide). Contre-essai : série qui ne tient plus avec « hier » détectée. Navigateur au format téléphone, clair et sombre, avec un historique simulé : vide ; entraînements seuls (« dernier score – », 2 jours de suite, phrase à la place de la courbe) ; 1 examen ; 24 examens → 20 points, repères 40 / 35 / 20 / 0, examen choisi correct au départ, aux flèches, au toucher et en glissant ; aucun texte sous 16 px ; aucune erreur dans la console. Parcours M1.5 (3 vrais examens) rejoué : historique, badges et examen revu inchangés, tableau de bord à jour. Couleur de la courbe : contraste ≥ 3:1 sur le fond de la carte dans les deux modes (script du guide des graphiques).
- **Non testé** : sur un vrai téléphone ; au clavier avec VoiceOver.
- **Critère de fin** : la courbe reflète l'historique réel.
- **Terminée le** : 2026-12-09

### M3.2 — Points faibles par thème · ✅
- **Fonctionnalités** : F-018
- **Tâches** :
  - [x] Taux de réussite par thème sur l'écran Thèmes (pourcentage et barre, comme le prototype), avec une phrase qui explique le calcul ; avant 5 réponses : « taux après 5 réponses (3 pour l'instant) »
  - [x] Les 2 thèmes au taux le plus bas : barre rouge et mention « Point faible » ; la ligne lance toujours l'entraînement du thème
- **Choix de l'utilisateur** (2026-12-09) : toutes les réponses données (examens et entraînements, depuis le début) ; écran Thèmes seulement ; les 2 plus faibles signalés ; taux à partir de 5 réponses.
- **Vérifié** (2026-12-09) : `npm run check` (63 contrôles, dont : taux arrondi, chaque réponse compte même pour une question répétée, pas de taux avant 5 réponses, question inconnue ignorée ; points faibles = 2 taux les plus bas, à égalité l'ordre des thèmes, aucun si un seul thème a un taux). Contre-essai : point faible signalé avec un seul thème → détecté. Une erreur dans mon propre contrôle (cas d'égalité préparé avec 4 réponses au lieu de 5) a été corrigée avant validation ; l'app était juste. Navigateur au format téléphone, clair et sombre, historique simulé : Circulation 80 %, Conducteur 60 %, La route « 3 pour l'instant », Premiers secours 25 % et Mécanique 20 % en rouge avec « Point faible », Environnement 90 %, thèmes sans réponse inchangés ; toucher Premiers secours → séance, question 1 sur 20 ; aucun texte sous 16 px ; aucune erreur. Parcours M2.1 et M2.2 rejoués : inchangés.
- **Non testé** : sur un vrai téléphone ; VoiceOver (le nom lu du lien contient le pourcentage et « Point faible »).
- **Critère de fin** : les taux correspondent aux réponses enregistrées.
- **Terminée le** : 2026-12-09

### M3.3 — Indice « prêt pour l'examen » · ✅
- **Fonctionnalités** : F-019
- **Tâches** :
  - [x] Calcul défini avec l'utilisateur (`lib/readiness.ts`) : pourcentage = moyenne des 5 derniers examens rapportée à 38 (plafonné à 100 %) ; « Prêt » = 3 séries différentes à 38/40 ou plus parmi les 10 derniers examens, conseil du cahier (« Viser plusieurs résultats de 38/40 ou plus sur des séries différentes ») ; un examen aléatoire compte comme une série à part ; entraînements exclus
  - [x] Carte « Prêt pour l'examen ? » dans l'Historique, sous les tuiles : pourcentage et barre, moyenne en clair, ronds et phrase « 2 sur 3 séries différentes… », liste des séries qui comptent, pastille « ✓ Prêt pour l'examen » ou « Encore N séries… » ; sans examen : une phrase d'invitation
- **Choix de l'utilisateur** (2026-12-09) : afficher les deux (pourcentage et règle du cahier) ; 3 séries ; parmi les 10 derniers examens ; dans l'Historique, sous les tuiles.
- **Vérifié** (2026-12-09) : `npm run check` (64 contrôles, dont l'indice : aucun examen, moyenne des 5 derniers arrondie, plafond à 100 %, meilleur résultat par série, 2 examens aléatoires = 2 séries, examens hors des 10 derniers ignorés, entraînements exclus). Contre-essais (4 règles cassées exprès : « Prêt » à 4 séries, aléatoires confondus, plafond retiré, fenêtre de 20 examens) → tous détectés. Navigateur au format téléphone, clair et sombre, historique simulé : entraînements seuls → phrase d'invitation ; un examen à 30 → 79 %, ○○○, « Encore 3 séries » ; Série 02 à 39 puis 40 et un aléatoire à 38 → 97 %, ●●○, Série 02 comptée une fois (40/40), « Encore 1 série » ; Série 05 à 38 en plus → ●●●, « ✓ Prêt pour l'examen » ; chiffres recalculés à la main ; aucun texte sous 16 px ; aucune erreur. Parcours M1.5 et M3.1 rejoués : inchangés.
- **Remarque** : les deux mesures peuvent différer (ex. « Prêt » à 97 %, ou 100 % sans être « Prêt » si la même série est refaite) ; c'est voulu, la carte explique chacune.
- **Non testé** : sur un vrai téléphone ; VoiceOver.
- **Critère de fin** : l'indice et sa règle de calcul sont visibles et compréhensibles.
- **Terminée le** : 2026-12-09

### M3.4 — Date d'examen et plan · ✅
- **Fonctionnalités** : F-020
- **Tâches** :
  - [x] Saisie de la date (à partir d'aujourd'hui) et du lieu facultatif (60 caractères), enregistrés sur l'appareil (`lib/examDate.ts`, `localStorage`) ; modifier, annuler, effacer
  - [x] Plaque jaune en haut de l'Accueil (prototype Profil.html) : « Examen le 14 janvier 2027 » (année seulement si ce n'est pas l'année en cours), « Dans 36 jours · centre de Lyon 3e » (Demain, Aujourd'hui, Date passée), rythme conseillé, « Conseil de l'app, pas une règle officielle » ; sans date : invitation « Indiquer ma date »
  - [x] Rythme par étapes : plus de 30 jours → 3 examens blancs par semaine et un thème faible ; 8 à 30 jours → 1 examen blanc par jour ; 2 à 7 jours → 1 examen blanc par jour et la révision des erreurs ; la veille → pas de nouvel examen, relire ses erreurs et se reposer ; le jour J → bonne chance ; date passée → invitation à indiquer une nouvelle date
- **Choix de l'utilisateur** (2026-12-09) : Accueil, en haut ; lieu facultatif ; rythme par étapes selon les jours restants. Le cahier ne donne pas de rythme (pages de conseils relues) : c'est un conseil de l'app, signalé comme tel.
- **Écart** : pour la veille, l'option choisie disait « relire les Repères » ; les Repères n'existent pas encore dans l'app (M4.1), le texte dit donc « relisez vos erreurs ». À remplacer en M4.1 si l'utilisateur le souhaite. **Résolu en M4.1** (2026-12-10) : « relisez les Repères essentiels et vos erreurs », avec un lien vers l'écran.
- **Vérifié** (2026-12-09) : `npm run check` (66 contrôles, dont : date relue, lieu limité à 60 caractères, 30 février et donnée abîmée refusés, année bissextile ; jours restants lus à 23 h 30 et à travers le passage à l'heure d'été ; limites de chaque étape 31/30/8/7/2/1/0/−1). Contre-essais (4 règles cassées exprès : arrondi des jours, limite de 7 jours, jour inexistant accepté, lieu non limité) → tous détectés. Navigateur au format téléphone, clair et sombre : invitation sans date ; formulaire (focus sur son titre) ; envoi vide → « Indiquez la date… » (champ marqué invalide) ; hier → « Choisissez une date à partir d'aujourd'hui » ; +36 jours avec lieu → plaque correcte, lieu sans espaces autour, focus rendu au bouton Modifier ; gardée après rechargement ; étapes à 10, 3, 1, 0 et −2 jours ; Annuler sans changement ; Effacer vide le stockage ; donnée abîmée ignorée ; aucun texte sous 16 px ; aucune erreur. Test de niveau depuis l'Accueil (M2.4) rejoué : inchangé.
- **Non testé** : sur un vrai téléphone (calendrier natif du champ date d'iOS / Android) ; VoiceOver.
- **Critère de fin** : le plan s'adapte à la date saisie.
- **Terminée le** : 2026-12-09

### M3.5 — Parcours guidé en 10 étapes · ✅
- **Fonctionnalités** : F-049
- **Tâches** :
  - [x] Logique (`lib/guidedPath.ts`) : une étape par thème, dans l'ordre des thèmes ; étape faite dès qu'une séance sur son thème est terminée (tout score) ; étape en cours = la première pas faite ; examen blanc débloqué quand les étapes 1 à 7 sont faites ; rien n'est stocké
  - [x] Section « Votre parcours » sur l'Accueil (après la présentation, avant les boutons des séries) : « Étape 6 sur 10. Encore 2 étapes avant l'examen blanc. », la règle en une phrase, la carte bleue de l'étape en cours (« ÉTAPE 6 · THÈME 6 », thème, « Réussite : 38 % », bouton « C'est parti » qui lance la séance du thème) ; parcours fini : carte « Parcours terminé » et bouton « Examen blanc aléatoire »
  - [x] Route sinueuse du prototype : étapes faites (carré bleu ✓), en cours (carré vert numéroté), à venir (rond rouge numéroté), plaque jaune « Examen blanc à l'étape 8 » entre les étapes 7 et 8, qui devient un lien « Examen blanc débloqué » ; les 80 séries restent libres
- **Choix de l'utilisateur** (2026-12-09) : une séance terminée suffit ; ordre des thèmes 1 à 10 ; sur l'Accueil ; carte de l'étape en haut et route dessous.
- **Vérifié** (2026-12-09) : `npm run check` (67 contrôles, dont : étape faite par une séance du thème même à 2/20, examens / révisions / test de niveau sans effet, thème 9 fait en avance, étape en cours, examen débloqué à l'étape 8, parcours fini). Contre-essais : étape en cours prise à la fin, examen débloqué à 8 étapes → détectés ; les deux conditions « séance » et « avec un thème » cassées n'étaient pas détectées car elles ne servaient à rien (seules les séances par thème ont un thème) : code simplifié. Navigateur au format téléphone, clair et sombre, historique simulé : vide → étape 1, « Encore 7 étapes » ; thèmes 1 à 5 et 9 faits + test de niveau + un examen avec 3 bonnes sur 8 en Premiers secours → étape 6, « Réussite : 38 % », ✓ sur l'étape 9 ; « C'est parti » → séance Premiers secours ; thèmes 1 à 7 → « L'examen blanc est débloqué », plaque devenue lien vers un examen aléatoire ; tout fait → « Parcours terminé » ; aucun chevauchement des arrêts ni débordement ; aucun texte sous 16 px ; aucune erreur. Parcours M3.4 (date d'examen) et M2.4 (test de niveau) rejoués : inchangés.
- **Non testé** : sur un vrai téléphone ; VoiceOver (la route est une liste ordonnée : « Étape 6, Premiers secours : en cours »).
- **Critère de fin** : le parcours avance avec les résultats réels de l'utilisateur.
- **Terminée le** : 2026-12-09

**Terminée le** : 2026-12-09

**Audit de code** (non prévu au plan, demandé par l'utilisateur ; skill `code-audit`) : fait le 2026-12-10, voir `Docs/Audit/AUDIT_03.md` (0 critique, 1 important, 10 mineurs). Plan de nettoyage appliqué en entier le 2026-12-10, à la demande de l'utilisateur : lot 1 (BUG-01, barre d'onglets qui débordait à 320 px : KNOWLEDGES K-010 ; BUG-02, date d'examen effacée de l'écran si le stockage est refusé), lot 3 (DUP-01 à DUP-03, FAC-01 : règle de saisie de la date dans `lib/examDate.ts` avec son contrôle), lot 5 (COM-01, CLA-01 à CLA-03). Vérifié : build, lint, `npm run check` (68 contrôles, dont 1 nouveau avec 3 contre-essais), navigateur clair et sombre (onglets à 280, 320, 360 et 390 px ; stockage refusé ; formulaire de date ; boutons-liens identiques à avant ; indice « 3 sur 3 » ; parcours ; écrans d'examen et d'entraînement inchangés après le changement d'ordre des styles). Reste ouverte la question de l'ordre des titres de l'Accueil (à trancher, éventuellement en M5) et, comme prévu, les points `tools/` de l'audit n°01.

---

## M4 — Pédagogie et médias
**Objectif** : enrichir les explications et les supports.
**Dépend de** : M1
**Fonctionnalités** : F-021 à F-025, F-034, F-035, F-045

### M4.1 — Repères essentiels et conseils · ✅
- **Fonctionnalités** : F-021, F-022
- **Tâches** :
  - [x] Un écran « Repères et conseils » (`/reperes`, `GuidePage`) : les 6 fiches « Repères essentiels » (p. 3) puis les 5 « Conseils du cahier » numérotés (p. 2), lus dans `reperes.json` et `conseils.json` (`getKeyPoints`, `getStudyTips`)
  - [x] Textes du cahier mot pour mot ; une note avant les conseils précise que l'app note les réponses et calcule le score toute seule (le cahier parle d'une feuille papier)
  - [x] Accès : bouton « Repères et conseils » sur l'Accueil, lien « Relire les Repères essentiels » sur le bilan d'examen et sur la plaque de date la veille de l'examen (rythme de la veille modifié)
  - [x] Contrôle automatique `checkGuidePages` : les fiches et les conseils affichés sont comparés au texte des pages 3 et 2 du PDF
- **Choix de l'utilisateur** (2026-12-10) : un seul écran ouvert depuis l'Accueil ; conseils mot pour mot avec la note ; texte de la veille modifié avec un lien.
- **Critère de fin** : contenu identique aux pages 2 et 3 du cahier.
- **Vérifié** : `npm run check` (le contrôle détecte un mot changé dans une fiche, dans un conseil, ou une fiche manquante) ; dans le navigateur, en clair et en sombre, à 390 et 320 px : 6 fiches et 5 conseils, aucun texte sous 16 px, pas de débordement, les trois chemins mènent à `/reperes`, liens de 44 px de haut, le lien de la plaque n'apparaît que la veille. Non essayé : un vrai téléphone, VoiceOver.
- **Terminée le** : 2026-12-10

### M4.2 — Lexique des panneaux · ✅
- **Fonctionnalités** : F-023
- **Tâches** :
  - [x] Écran « Lexique des panneaux » (`/panneaux`, `SignLexiconPage`) : les 30 panneaux du cahier, chacun avec son dessin, son nom (la bonne réponse de sa question) et l'explication du cahier (`lib/signLexicon.ts`)
  - [x] Rangement par famille officielle, dans l'ordre de l'Instruction interministérielle sur la signalisation routière (IISR, 1re partie, art. 3-1) : Danger (3), Intersection et priorité (5), Interdiction (13), Obligation (1), Fin d'interdiction (7), Indication (1) ; chaque panneau rattaché à la partie de l'IISR qui le définit (parties 2 à 5, vérifiées le 2026-12-10) ; l'écran dit d'où viennent les familles
  - [x] Recherche par mot-clé : sans accents ni majuscules, tous les mots tapés, dans le nom, l'explication et la famille ; nombre de panneaux trouvés annoncé aux lecteurs d'écran ; message si rien ne correspond
  - [x] Accès par un bouton en haut de l'écran « Repères et conseils » ; lien « Retour à Repères et conseils »
  - [x] Contrôles automatiques (`tools/check-signs.mjs`)
- **Choix de l'utilisateur** (2026-12-10) : ouvert depuis Repères et conseils (pas de 5e onglet) ; rangement par famille officielle.
- **Critère de fin** : les 30 panneaux sont consultables et trouvables par mot-clé.
- **Vérifié** : `npm run check` (3 contrôles ; un panneau changé de famille, une recherche qui garde les accents ou un tri retiré sont détectés) ; dans le navigateur, en clair à 390 px et en sombre à 320 px : 30 images chargées, 6 familles dans l'ordre, vitesses de 30 à 130 km/h, recherches « 90 », « Dos d'âne », « danger », « stationnement » et sans résultat, aucun texte sous 16 px, pas de débordement, aller et retour avec Repères et conseils. Non essayé : un vrai téléphone, VoiceOver.
- **Terminée le** : 2026-12-10

### M4.3 — Sources officielles et avertissement · ✅
- **Fonctionnalités** : F-024, F-045
- **Tâches** :
  - [x] Écran « Sources et limites » (`/sources`, `SourcesPage`) : avertissement sur plaque jaune (« Cette app n'est pas une banque officielle… », repris de la p. 1), les 9 sources de la p. 6 (liens qui s'ouvrent dans un nouvel onglet), comment les corrections y renvoient, puis la note du cahier mot pour mot
  - [x] Liens ciblés : 206 questions reliées à 7 sources d'après leur sujet (`lib/questionSources.ts`, liste dans CONTENU.md), après lecture des pages sources ; ligne « Pour en savoir plus : Service Public • vitesse au volant ↗ » sous l'explication, dans la correction d'examen (et l'examen revu) et dans « À retenir » ; les 294 autres questions renvoient à l'écran « Sources et limites »
  - [x] Les liens des corrections s'ouvrent dans un nouvel onglet : la correction d'un examen n'existe qu'à l'écran et serait perdue en la quittant
  - [x] Ligne d'avertissement en bas de l'Accueil avec un lien « Sources et limites » ; bouton « Sources et limites » en haut de Repères et conseils
  - [x] Contrôles : page 6 comparée au PDF (`checkSourcesPage`), nombre de questions par source, aucune question reliée à deux sources, cas limites écartés (`tools/check-sources.mjs`)
- **Choix de l'utilisateur** (2026-12-10) : liens ciblés + écran Sources ; avertissement sur l'écran Sources et une ligne sur l'Accueil ; écran ouvert depuis Repères et conseils.
- **Points non vérifiés** : l'article 5 de l'arrêté du 18 juillet 2019 (Légifrance refuse la lecture automatique) : listé sur l'écran comme dans le cahier, mais relié à aucune question.
- **Critère de fin** : les questions concernées affichent un lien vers leur source.
- **Retrait (2026-12-10, à la demande de l'utilisateur)** : la ligne « Pour en savoir plus » a été enlevée des corrections et de « À retenir », avec `lib/questionSources.ts`, `SourceLink` et `tools/check-sources.mjs` (F-024 ❌). L'écran « Sources et limites » reste, ouvert depuis l'Accueil et Repères et conseils.
- **Vérifié** : `npm run check` (une règle élargie, une adresse mal recopiée ou un sous-titre changé sont détectés) ; dans le navigateur, en clair à 390 px et en sombre à 320 px : écran Sources (9 liens, nouvel onglet annoncé aux lecteurs d'écran), accès depuis Repères et l'Accueil, correction de la Série 01 (40 liens, dont 11 vers une source précise), « À retenir » d'une séance, liens de 44 px au moins, aucun texte sous 16 px, pas de débordement. Non essayé : un vrai téléphone, VoiceOver, l'ouverture réelle des sites (l'essai vérifie les adresses).
- **Terminée le** : 2026-12-10

### M4.4 — Signaler une erreur · reportée en M7 (2026-12-10)
- **Fonctionnalités** : F-025
- **Tâches** :
  - [x] Bouton-lien « Signaler une erreur » sous l'explication (après la source) : correction d'examen, examen revu, « À retenir » de l'entraînement ; pas pendant un examen
  - [x] Il ouvre l'app e-mail avec un message déjà rédigé : objet « Code Training : erreur possible, question Q0005 », identifiant et place de la question (« Question 5 sur 40 »), énoncé, puis « Ce qui me semble faux ou peu clair : » (`lib/errorReport.ts`, `ReportErrorLink`)
  - [x] Adresse de réception à un seul endroit (`REPORT_EMAIL` dans `src/lib/errorReport.ts`) ; tant qu'elle est vide, le bouton n'est pas affiché
  - [x] Contrôle automatique (`tools/check-report.mjs`)
  - [ ] Renseigner l'adresse de réception, puis envoyer un signalement de test depuis un téléphone : **reporté en M7** (décision de l'utilisateur du 2026-12-10, l'app étant d'usage personnel). Le code est prêt et contrôlé ; le bouton reste caché tant que `REPORT_EMAIL` est vide.
- **Choix de l'utilisateur** (2026-12-10) : e-mail pré-rempli, sans serveur ; bouton dans les corrections et « À retenir » ; ouvert directement, sans formulaire ; adresse donnée plus tard.
- **Critère de fin** : un signalement de test arrive bien à l'auteur (pas encore possible : adresse à fournir).
- **Vérifié** : `npm run check` (un message non encodé ou un lien créé sans adresse sont détectés) ; dans le navigateur, sans adresse : aucun bouton ; avec l'adresse fictive `test@exemple.fr` mise le temps de l'essai puis retirée : 40 boutons dans la correction de la Série 01 et 1 dans « À retenir », 44 px de haut, e-mail décodé complet (destinataire, objet, énoncé), clair à 390 px et sombre à 320 px, aucun texte sous 16 px. Non essayé : l'ouverture réelle de l'app e-mail et la réception.
- **Terminée le** : — (reportée)

### M4.5 — Images supplémentaires et crédits · ✅
- **Fonctionnalités** : F-034, F-035
- **Tâches** :
  - [x] 9 questions de situation illustrées par un schéma fait pour l'app (`public/images/schemas/Qxxxx.svg`) : voyants de température (Q0004), de freinage (Q0176) et de pression d'huile (Q0217) ; ligne mixte (Q0328) ; cycliste et ligne continue (Q0252) ; feu rouge et flèche orange (Q0085) ; passage à niveau (Q0271) ; giratoire (Q0204) ; intersection sans signalisation (Q0344). Ma voiture en bleu nuit, les autres usagers en gris ; ni texte ni flèche de manœuvre, la scène sans la réponse
  - [x] Affichage à la place des panneaux (examen, entraînement, correction), texte alternatif qui décrit la scène sans la réponse (`lib/illustrations.ts`, `QuestionIllustration`)
  - [x] Crédits dans l'app : partie « Crédits des images » en bas de « Sources et limites » ; ligne des schémas dans CREDITS.md
  - [x] Contrôle `tools/check-illustrations.mjs` : schémas et panneaux présents, textes alternatifs, aucun fichier d'image en trop
- **Choix de l'utilisateur** (2026-12-10) : schémas maison pour ~9 questions ; crédits dans « Sources et limites » ; intégration directe, retouches possibles ensuite.
- **Critère de fin** : chaque image ajoutée a sa ligne dans CREDITS.md et dans l'app.
- **Vérifié** : planche des 9 schémas relue (sens giratoire corrigé : les voitures de l'anneau tournaient dans le sens des aiguilles d'une montre) ; `npm run check` (une image en trop ou un schéma manquant sont détectés) ; dans le navigateur, en clair à 390 px et en sombre à 320 px : schéma à la 1re question de la Série 11 pendant l'examen, dans la correction de la Série 01 (Q0004), crédits sur l'écran Sources, aucun texte sous 16 px, pas de débordement. Non essayé : un vrai téléphone, VoiceOver.
- **Terminée le** : 2026-12-10

**Terminée le** : 2026-12-10 (M4.4 reportée en M7)

---

## M5 — Confort, PWA, accessibilité
**Objectif** : une app agréable au quotidien, installable et utilisable hors ligne.
**Dépend de** : M1
**Fonctionnalités** : F-037 à F-042

### M5.1 — Réglages, mode sombre, taille du texte · ✅
- **Fonctionnalités** : F-039, F-040, F-042
- **Choix de l'utilisateur (2026-12-10)** : lien « Réglages » en haut à droite ; thème Automatique / Clair / Sombre ; 3 tailles de texte (100, 115 et 130 %) ; chrono par défaut = le même réglage que le chrono présélectionné avant un examen.
- **Tâches** :
  - [x] Écran Réglages (`/reglages`, `SettingsPage`) et lien dans l'en-tête
  - [x] Thème sombre piloté par l'attribut `data-theme` de la page, appliqué avant le premier affichage (script de `index.html`) puis par `src/lib/appearance.ts` ; « Automatique » suit le téléphone en direct
  - [x] Taille du texte par l'attribut `data-text-size` (toutes les polices sont en rem)
  - [x] Chrono par défaut (`timerPreference.ts`, partagé avec l'écran de départ) ; cartes de choix communes `ChoiceCards`
  - [x] Contrôles `tools/check-settings.mjs` (lecture des réglages, script de `index.html` identique à l'app dans 33 cas, styles présents), contre-essais faits
  - [x] Bug corrigé en cours de route : « Suivante » coupé avec le texte agrandi en examen 30 min (KNOWLEDGES K-013)
- **Vérifié** (2026-12-10) : navigateur au format téléphone (320 px) : chaque choix s'applique tout de suite et reste après rechargement ; « Automatique » passe en sombre puis en clair quand le système change, sans recharger ; choix au clavier (flèches) ; un examen lancé « Sans chrono » devient le chrono par défaut des Réglages ; aucun texte sous 16 px ; aucun débordement de côté dans les 3 tailles sur les écrans principaux (mesure corrigée, K-013). Non testé : sur le téléphone de l'utilisateur.
- **Critère de fin** : les réglages sont conservés après rechargement.
- **Terminée le** : 2026-12-10

### M5.2 — Installation et hors ligne · ✅
- **Fonctionnalités** : F-037, F-038
- **Choix de l'utilisateur (2026-12-10)** : icône « CT » en panneau bleu nuit ; nouvelle version appliquée au prochain lancement (jamais de rechargement pendant un examen) ; aide « Installer l'app » dans Réglages.
- **Tâches** :
  - [x] PWA avec `vite-plugin-pwa` 2.0.0 : manifest (nom, français, plein écran, couleurs sable), service worker qui garde les 63 fichiers de l'app (code et questions, 30 panneaux, 9 schémas, polices, icônes)
  - [x] Icônes : dessins `tools/icons/*.svg`, images produites par `tools/make_icons.swift` (192, 512, « adaptable » Android 512, iPhone 180, SVG pour l'onglet)
  - [x] Aide « Installer l'app » dans Réglages (iPhone avec Safari, Android avec Chrome ; libellés vérifiés le 2026-12-10)
  - [x] Contrôles `tools/check-pwa.mjs` (construction dans un dossier temporaire : tous les fichiers gardés hors ligne, mise à jour qui attend, manifest et icônes à la bonne taille), contre-essais faits
  - [x] Essai sur téléphone : app installée depuis https://gerarbolo.github.io/code-training/, puis utilisée en mode avion (fait par l'utilisateur, 2026-12-10)
- **Vérifié** (2026-12-10) : version construite (`npm run preview`) ouverte une fois dans Chrome, puis **serveur arrêté** : Accueil, Séries, Thèmes, Historique, Repères, Panneaux (30 images sur 30), Sources et Réglages s'ouvrent ; examen S01 ouvert par lien direct, avec le panneau (Q2) et le schéma (Q4) ; polices et icônes présentes ; aucune erreur. Non testé : l'arrivée d'une nouvelle version (vérifiée seulement par la configuration contrôlée).
- **Critère de fin** : l'app installée sur téléphone fonctionne en mode avion.
- **Terminée le** : 2026-12-10

### M5.3 — Accessibilité · ✅
- **Fonctionnalités** : F-041
- **Tâches** :
  - [x] Audit dans le navigateur, 19 écrans, en clair et en sombre : axe-core 4.14.1 (règles WCAG 2.0 à 2.2 A et AA et bonnes pratiques), contour de focus mesuré avec de vraies pressions sur Tab, contraste de chaque texte contre son vrai fond, ordre des titres
  - [x] 4 corrections (accord de l'utilisateur, 2026-12-10) : focus rendu au bouton ⏸ à la fermeture de la pause (K-015) ; contour clavier blanc dans les panneaux bleus (K-016) ; titre d'onglet propre à chaque écran et focus sur le titre principal à chaque changement d'écran ; zone « contenu principal » (`<main>`) sur les écrans plein écran
  - [x] Contrôles `tools/check-accessibility.mjs` (titre d'onglet des 12 écrans, contour dans les panneaux bleus), contre-essais faits
  - [x] Textes alternatifs : aucun constat d'axe-core (panneaux neutres pendant l'examen, schémas décrits, images décoratives vides)
  - [x] Essai VoiceOver sur iPhone (reporté depuis M0.4) : fait par l'utilisateur, « tests ok » (2026-12-10)
- **Vérifié** (2026-12-10) : après corrections, 0 constat axe-core et 0 contour de focus sous 3:1 sur les 19 écrans, dans les deux thèmes ; environ 690 textes par thème, tous au contraste AA ; un examen de 40 questions passé entièrement au clavier (Tab, Espace, Entrée), résultat puis correction ; à chaque question, le focus arrive sur « Question N sur 40 » ; pause ouverte et refermée au clavier (Échap ou « Reprendre ») avec retour du focus sur ⏸ ; onglet « Séries » choisi au clavier : focus sur « Les 80 séries », onglet du navigateur « Les 80 séries · Code Training ».
- **Critère de fin** : un examen se passe entièrement au clavier ; contrastes AA vérifiés.
- **Terminée le** : 2026-12-10

**Terminée le** : 2026-12-10

---

## M6 — Mise en ligne
**Objectif** : mettre l'app en ligne (https) pour l'installer sur le téléphone, avec ses textes légaux. Les comptes (F-027 à F-029) sont reportés en M7 (décision du 2026-12-10).
**Dépend de** : M1 à M5
**Fonctionnalités** : F-043, F-044

### M6.1 — Hébergement · ✅
- **Fonctionnalités** : F-043
- **Tâches** :
  - [x] Choisir l'hébergeur : GitHub Pages, dépôt public, adresse gratuite `<compte>.github.io/code-training/`, mise en ligne automatique (choix de l'utilisateur, 2026-12-10)
  - [x] Préparer l'app pour le sous-dossier `/code-training/` (`base`, `basename`, `toPublicUrl`) et le fichier de mise en ligne `.github/workflows/deploy.yml` (2026-12-10)
  - [x] Essai de la version construite servie comme par GitHub Pages : lien direct, 30 panneaux, navigation, page introuvable, service worker, puis hors ligne (2026-12-10)
  - [x] Dépôt public `gerarbolo/code-training` créé, Pages activé (source « GitHub Actions »), premier envoi : mise en ligne réussie en 22 s (2026-12-10)
  - [x] Essai en ligne sur ordinateur (https://gerarbolo.github.io/code-training/) : lien direct, 30 panneaux, navigation, page introuvable, service worker, puis hors ligne (2026-12-10)
  - [x] Essai en ligne sur téléphone : installation et mode avion (fait par l'utilisateur, 2026-12-10)
- **Critère de fin** : l'app est accessible à son adresse publique.
- **Terminée le** : 2026-12-10

### M6.2 — Pages légales · ✅
- **Fonctionnalités** : F-044
- **Choix de l'utilisateur (2026-12-10)** : éditeur présenté sous le nom de l'app (édition non professionnelle) ; adresse de contact fournie plus tard ; app cachée des moteurs de recherche pour l'instant ; liens seulement dans Réglages.
- **Tâches** :
  - [x] Écran « Mentions légales » : éditeur, hébergeur (GitHub, Inc., vérifié sur docs.github.com), contenu et droit d'auteur, limites
  - [x] Écran « Confidentialité » : rien envoyé à l'éditeur, données gardées sur l'appareil, comment les effacer, adresses IP enregistrées par GitHub, signalement d'erreur, réclamation à la CNIL
  - [x] Liens en fin de Réglages ; partie « Contact » prête (`CONTACT_EMAIL`, cachée tant qu'elle est vide) ; balise `noindex`
  - [x] Contrôles `tools/check-legal.mjs` (liens, typographie, accès depuis Réglages, `noindex`)
- **Vérifié** (2026-12-10) : dans Chrome, en 390 px, thèmes clair et sombre : 0 problème axe-core, 0 contraste insuffisant, titres sans saut, contour clavier visible sur les 8 éléments atteints au clavier, focus sur le titre à l'ouverture, aucun débordement ; liens extérieurs dans un nouvel onglet, lien vers « Sources et limites » ; partie « Contact » essayée avec une adresse de test puis remise à vide.
- **Reste ouvert** : l'adresse de contact ; l'identité donnée à l'hébergeur, condition de l'anonymat (non vérifié qu'un compte GitHub suffise).
- **Critère de fin** : pages accessibles depuis l'app (choix : depuis Réglages, présent en haut de chaque écran).
- **Terminée le** : 2026-12-10

### M6.3 et M6.4 — Comptes et synchronisation · reportées en M7 (2026-12-10)
- **Décision de l'utilisateur (2026-12-10)** : l'app sert à l'usage personnel de l'utilisateur, sur son téléphone Android, sans publication prévue. La progression reste en local : pas de compte ni de Supabase (F-027 à F-029 passent en M7).
- **Éléments vérifiés le 2026-12-10, utiles si les comptes reviennent** : Supabase gratuit se met en pause après une semaine d'inactivité ; son envoi d'e-mails intégré ne sert qu'aux membres de l'équipe du projet (2 par heure, « pas fait pour la production »), d'où un service d'e-mails à brancher (Resend exige un nom de domaine ; Brevo non vérifié) ; région Paris possible ; contrat RGPD (DPA) proposé.
- **Accès à l'app** : l'utilisateur veut être seul à s'en servir, mais garde l'hébergement actuel (adresse non diffusée, cachée des moteurs de recherche, dépôt public). Vérifié : avec GitHub gratuit, rendre le dépôt privé dépublie le site ; un site Pages privé demande GitHub Enterprise Cloud. Piste écartée pour l'instant : Cloudflare Pages + Cloudflare Access (code par e-mail, limites gratuites non vérifiées) ; changer d'adresse ferait repartir de zéro la progression du téléphone.

**Risques**
- Les identifiants de questions (`Q0001`…) doivent rester figés : la progression enregistrée y fait référence.

🔍 **Audit de code en fin de milestone** (skill `code-audit`) : fait le 2026-12-10, voir `Docs/Audit/AUDIT_04.md` (0 critique, 0 important, 8 mineurs ; couvre aussi M4 et M5). Plan de nettoyage appliqué en entier le 2026-12-10, à la demande de l'utilisateur : lot 1 (BUG-01, barre du haut du téléphone en mode sombre : balise `theme-color` mise à jour par `applyTheme`, contrôle `checkThemeColor` ; vérifié le 2026-12-10 sur le téléphone Android de l'utilisateur : barre foncée en mode sombre), lot 2 (MORT-01), lot 3 (DUP-01 : classe `.text-input` ; DUP-02 : classes `.navy-panel` et `.navy-panel-inner`, `checkPanelFocus` adapté ; la liste verticale recopiée, 7 lignes, est laissée telle quelle), lot 5 (CLA-01 : 63 textes de l'interface passés à l'espace insécable, nouveau contrôle `tools/check-texts.mjs` sur 386 textes ; COM-01), TAI-01 à revoir vers 900 lignes, FAC-01 tranché (M4.4 reportée en M7). Vérifié : build, lint, `npm run check` (90 contrôles, dont 2 nouveaux et 3 contre-essais), navigateur clair et sombre (couleur de la barre à chaque changement de thème, panneaux bleus et champs identiques à avant, contour clavier blanc dans les panneaux, axe-core sans problème, aucune espace ordinaire avant la ponctuation à l'écran). Restent ouverts, comme prévu, les points `tools/` de l'audit n°01.

🔍 **Audit complet après M6** (demandé par l'utilisateur) : fait le 2026-12-10, voir `Docs/Audit/AUDIT_05.md` (0 critique, 1 important, 18 mineurs). Lot 1 (bugs) appliqué le 2026-12-10 à la demande de l'utilisateur : BUG-01 (bouton « Abandonner » de l'entraînement en cours sans style, K-019), BUG-02 (double appui sur « Vérifier », K-020 ; délai `NEXT_DELAY_MS`, contrôle `checkNextDelay`), BUG-03 (protection des données, `protectStoredData`, contrôle `checkStoredDataProtection`), BUG-04 (« – » au lieu de « 0 » pour le meilleur score), BUG-05 (focus des écrans de message, croix muette), BUG-06 (liseré blanc des boutons verts en sombre, choix de l'utilisateur ; voile `--color-scrim`), BUG-07 (examen à reprendre lu une seule fois). Vérifié : build, lint, `npm run check` (91 contrôles, dont 2 nouveaux avec contre-essai), navigateur en clair et en sombre (double appui à 150 ms puis appui normal, bouton 16 px / 44 px souligné, liseré blanc, voile, historique sans examen, examen repris jusqu'au résultat et à la correction). Non vérifié : la protection des données sur le téléphone (Chrome sans fenêtre la refuse, une app installée peut l'obtenir). Lots 2, 3, 5 et 6 en attente.

**Terminée le** : 2026-12-10

---

## M7 — Plus tard
**Objectif** : évolutions après l'ouverture au public ; sous-étapes à définir le moment venu.
**Fonctionnalités** : F-025 (signaler une erreur : code prêt, adresse à fournir ; reporté le 2026-12-10), F-027 à F-029 (comptes et synchronisation, reportés le 2026-12-10), F-032 (back-office), F-046 (espace auto-école), F-047 (monétisation), F-048 (traductions), F-052 (rappel quotidien)
