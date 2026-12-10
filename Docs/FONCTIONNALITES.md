# Fonctionnalités — Code Training

Dernière mise à jour : 2026-12-10

Web app publique, pensée d'abord pour le mobile, pour s'entraîner à l'examen du code de la route (permis B, France) avec des examens blancs corrigés. Le contenu vient du cahier « Code Training — 80 examens blancs corrigés » de l'auteur : 500 questions uniques, réparties en 80 séries de 40.

Priorités : 🔴 Indispensable · 🟠 Important · 🟡 Souhaitable · ⚪ Plus tard
Statuts : 📝 À faire · 🚧 En cours · ✅ Fait · ❌ Abandonné

## Résumé
| Thème | Nb | 🔴 | 🟠 | 🟡 | ⚪ | ✅ |
|---|---|---|---|---|---|---|
| Examens | 10 | 7 | 2 | 1 | 0 | 10 |
| Entraînement | 5 | 0 | 2 | 3 | 0 | 5 |
| Progression | 8 | 0 | 4 | 4 | 0 | 8 |
| Pédagogie | 5 | 0 | 1 | 3 | 1 | 3 |
| Comptes et données | 4 | 1 | 0 | 0 | 3 | 1 |
| Contenu et administration | 3 | 2 | 0 | 0 | 1 | 2 |
| Médias | 3 | 1 | 0 | 2 | 0 | 2 |
| Confort, accessibilité, PWA | 7 | 1 | 6 | 0 | 0 | 7 |
| Mise en ligne et légal | 3 | 0 | 3 | 0 | 0 | 3 |
| Plus tard | 4 | 0 | 0 | 0 | 4 | 0 |
| **Total** | **52** | **12** | **18** | **13** | **9** | **41** |

## Examens
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-001 | L'utilisateur peut choisir et passer l'une des 80 séries du cahier (40 questions) | 🔴 | ✅ | M0.4, M1.1 | Série 01 passée en entier (M0.4) ; 80 séries vérifiées contre le PDF par `npm run check` (M1.1) |
| F-002 | L'utilisateur peut lancer un examen aléatoire de 40 questions tirées de la banque, réparties par thème | 🔴 | ✅ | M1.4 | 4 par thème, thèmes et réponses mélangés ; carte « Nouvel examen » (Séries) et bouton sur l'Accueil |
| F-003 | Pour chaque question, l'utilisateur choisit une ou plusieurs réponses (A à D) puis valide | 🔴 | ✅ | M0.4 | Comme à l'examen officiel |
| F-004 | L'utilisateur choisit le chrono : 20 s par question, 30 min au total, ou sans chrono | 🔴 | ✅ | M0.4, M1.2 | Écran « Prêt ? » avant l'examen, dernier choix retenu ; 30 min = navigation libre ; sans chrono = comme le jour J |
| F-005 | En mode 20 s par question, la question est validée automatiquement à la fin du temps et on ne peut pas revenir en arrière | 🔴 | ✅ | M0.4 | Fidèle à l'officiel |
| F-006 | À la fin, l'utilisateur voit son score sur 40 et s'il a réussi (35/40 minimum) | 🔴 | ✅ | M0.4 | 1 point seulement si la réponse est entièrement exacte. Verdict (prototype, validé le 2026-12-09) : « Feu vert » à partir de 35, « Feu orange » de 30 à 34, « Feu rouge » en dessous |
| F-007 | L'utilisateur consulte la correction détaillée : ses réponses, les bonnes réponses, l'explication et l'image | 🔴 | ✅ | M0.4, M1.3 | Fait en M0.4, filtre « Erreurs / Toutes » compris ; revoir une correction passée depuis l'historique : M1.5 (F-015) |
| F-008 | Le conseil de fin de série du cahier est affiché avec le résultat | 🟡 | ✅ | M1.3 | Plaque jaune sur l'écran Résultat ; 80 conseils vérifiés avec le PDF |
| F-009 | Un examen interrompu (application fermée) peut être repris | 🟠 | ✅ | M1.2 | Carte « Examen en cours » (Accueil, Séries) ; en 20 s la question repart à 20 s ; en 30 min le temps restant est gardé |
| F-010 | L'utilisateur peut abandonner un examen en cours | 🟠 | ✅ | M0.4, M1.2 | Bouton ✕ ou « Abandonner » sur la carte, avec confirmation ; l'examen enregistré est effacé |

### F-005 — Mode fidèle à l'examen officiel
- **En tant que** candidat **je veux** passer un examen dans les conditions réelles **afin de** savoir si je suis prêt.
- **Critères d'acceptation** :
  - [x] Une question à la fois, 20 s par question, compte à rebours visible.
  - [x] À 0 s, la réponse en cours est enregistrée (vide si rien n'est coché) et la question suivante s'affiche.
  - [x] Aucun retour à une question précédente.
  - [x] La correction n'apparaît qu'après la 40e question.
- **Cas limites** : changement d'onglet ou mise en veille du téléphone pendant le chrono (le temps continue de s'écouler ; au retour, seule la question en cours expire) ; aucune réponse cochée (bouton Valider inactif, validation vide à 0 s).

## Entraînement
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-011 | L'utilisateur peut s'entraîner sur un thème, avec la correction après chaque question | 🟠 | ✅ | M2.1 | Onglet « Thèmes » ; séances de 20 questions, jamais vues d'abord (choix du 2026-12-09) ; bilan, correction, ligne « Entraînement » dans l'historique |
| F-012 | L'utilisateur peut revoir uniquement les questions qu'il a ratées, jusqu'à les maîtriser | 🟠 | ✅ | M2.2 | Carte « Mes erreurs » sur l'écran Thèmes ; liste = dernière réponse fausse ou vide, tous modes ; sortie dès la première réussite (choix du 2026-12-09) ; séances de 20 questions au plus |
| F-013 | Les questions ratées reviennent à intervalles de plus en plus longs (répétition espacée) | 🟡 | ✅ | M2.3 | Ratée puis réussie → rappels à 1, 3, 7, 15, 30 jours, puis maîtrisée ; ratée → « Mes erreurs » ; carte « À revoir aujourd'hui » sur l'écran Thèmes (choix du 2026-12-09) |
| F-014 | Un test de niveau initial situe l'utilisateur et propose par où commencer | 🟡 | ✅ | M2.4 | Carte sur l'Accueil ; 40 questions, 4 par thème, correction après chacune ; bilan : thème le plus faible + score des 10 thèmes (choix du 2026-12-09) |
| F-050 | L'utilisateur peut mettre en pause une séance d'entraînement | 🟡 | ✅ | M2.1 | Jamais en mode examen fidèle : pas de pause à l'épreuve officielle (décidé le 2026-12-09). Reprendre / Recommencer / Quitter ; séance quittée reprise depuis l'écran Thèmes |

## Progression
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-015 | L'utilisateur voit l'historique de ses examens (date, score, réussi ou non) et peut revoir chaque correction | 🟠 | ✅ | M1.5 | Onglet « Historique » : tuiles (examens passés, dernier et meilleur score, jours de suite depuis M3.1), liste, examen revu (résultat + correction) |
| F-016 | La liste des séries montre celles déjà faites et réussies | 🟠 | ✅ | M1.5 | Badge avec le meilleur score : « ✓ 37/40 » (réussie) ou « Faite · 31/40 » |
| F-017 | L'utilisateur voit la courbe de ses scores dans le temps | 🟠 | ✅ | M3.1 | En haut de l'Historique : 20 derniers examens sur 40, ligne du seuil ; examen choisi au toucher ou aux flèches |
| F-018 | L'utilisateur voit son taux de réussite par thème (points faibles) | 🟠 | ✅ | M3.2 | Écran Thèmes : % de réponses justes (toutes les réponses), à partir de 5 réponses ; les 2 plus faibles marqués « Point faible » |
| F-019 | Un indice « prêt pour l'examen » est calculé à partir des derniers résultats | 🟡 | ✅ | M3.3 | Historique, sous les tuiles : % = moyenne des 5 derniers examens rapportée à 38 ; « Prêt » = 3 séries différentes à 38/40 ou plus parmi les 10 derniers (conseil du cahier) |
| F-049 | Un parcours guidé en 10 étapes (un thème par étape) mène à l'examen blanc, débloqué à l'étape 8 | 🟡 | ✅ | M3.5 | Sur l'Accueil, ordre des thèmes ; étape faite dès qu'une séance du thème est terminée ; en plus des 80 séries, qui restent toujours libres d'accès (décidé le 2026-12-09) |
| F-051 | L'utilisateur voit combien de jours de suite il s'est entraîné | 🟡 | ✅ | M3.1 | Tuile de l'Historique ; un jour compte avec un examen ou une séance terminés, la série tient jusqu'au lendemain |
| F-020 | L'utilisateur indique sa date d'examen ; l'app affiche un compte à rebours et propose un rythme de révision | 🟡 | ✅ | M3.4 | Plaque jaune en haut de l'Accueil, lieu facultatif ; rythme par étapes (> 30 j, 8-30 j, dernière semaine, veille, jour J), présenté comme un conseil de l'app |

## Pédagogie
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-021 | L'utilisateur peut consulter les fiches « Repères essentiels » | 🟠 | ✅ | M4.1 | `reperes.json`, écran `/reperes` |
| F-022 | L'utilisateur peut lire le mode d'emploi et les conseils du cahier | 🟡 | ✅ | M4.1 | `conseils.json`, même écran, avec une note : l'app calcule le score |
| F-023 | L'utilisateur peut parcourir et rechercher un lexique des panneaux avec leur signification | 🟡 | ✅ | M4.2 | 30 panneaux du cahier, écran `/panneaux`, rangés par famille officielle (IISR) |
| F-024 | Les explications renvoient vers les sources officielles concernées (Service Public, Légifrance, Sécurité routière) | 🟡 | ❌ | M4.3 | Fait en M4.3, puis retiré le 2026-12-10 à la demande de l'utilisateur : plus de ligne « Pour en savoir plus » sous les corrections. Les 9 sources restent listées sur l'écran `/sources` |
| F-025 | L'utilisateur peut signaler une question ambiguë ou erronée | ⚪ | 📝 | M7 | Reporté le 2026-12-10 (usage personnel). Code prêt et contrôlé : e-mail pré-rempli, bouton caché tant que `REPORT_EMAIL` est vide |

## Comptes et données
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-026 | Tout fonctionne sans compte : la progression est gardée sur l'appareil | 🔴 | ✅ | M1.5 | IndexedDB (historique) et localStorage (examen en cours, chrono) ; survit à la fermeture du navigateur |
| F-027 | L'utilisateur peut créer un compte (facultatif), se connecter et réinitialiser son mot de passe | ⚪ | 📝 | M7 | Reporté le 2026-12-10 (usage personnel, progression en local). Si repris : e-mail + mot de passe (choix du 2026-12-10), Supabase |
| F-028 | Avec un compte, la progression est synchronisée entre téléphone et ordinateur | ⚪ | 📝 | M7 | Reporté le 2026-12-10 ; fusion avec la progression locale existante |
| F-029 | L'utilisateur peut exporter ou supprimer ses données et son compte | ⚪ | 📝 | M7 | Reporté le 2026-12-10 ; RGPD |

## Contenu et administration
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-030 | Les questions, corrections et séries sont extraites automatiquement du PDF source, avec contrôles | 🔴 | ✅ | M0.1 | 500 questions, 0 anomalie |
| F-031 | Chaque question est classée dans l'un des 10 thèmes de l'épreuve | 🔴 | ✅ | M0.1 | Classement déduit, voir Questions ouvertes |
| F-032 | Un administrateur peut ajouter et corriger des questions et des images sans toucher au code | ⚪ | 📝 | M7 | Back-office |

## Médias
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-033 | Les questions sur un panneau affichent son image, agrandissable | 🔴 | 🚧 | M0.4 | Images découpées du PDF et affichées pendant l'examen et dans la correction (M0.4) ; agrandissement à faire |
| F-034 | Des photos libres de droits ou des schémas illustrent d'autres questions de situation | 🟡 | ✅ | M4.5 | 9 schémas SVG faits pour l'app (choix du 2026-12-10 : pas de photos) |
| F-035 | Les crédits des images sont consultables dans l'app | 🟡 | ✅ | M4.5 | Partie « Crédits des images » de l'écran Sources et limites ; voir `CREDITS.md` |

## Confort, accessibilité, PWA
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-036 | L'interface est pensée d'abord pour le téléphone et s'adapte à l'ordinateur | 🔴 | ✅ | M0.4 | Validé sur téléphone le 2026-12-09 |
| F-037 | L'utilisateur peut installer l'app sur l'écran d'accueil (PWA) | 🟠 | ✅ | M5.2 | Manifest, icônes, aide « Installer l'app » dans Réglages ; installée sur téléphone depuis l'adresse en ligne (2026-12-10) |
| F-038 | L'app fonctionne hors ligne une fois chargée | 🟠 | ✅ | M5.2 | Vérifié dans Chrome serveur arrêté, puis sur téléphone en mode avion (2026-12-10) |
| F-039 | L'utilisateur peut passer en mode sombre (ou suivre le réglage du téléphone) | 🟠 | ✅ | M5.1 | Écran Réglages : Automatique, Clair, Sombre ; « Automatique » suit le téléphone même app ouverte (2026-12-10) |
| F-040 | L'utilisateur peut agrandir la taille du texte | 🟠 | ✅ | M5.1 | 3 tailles : Normale, Grande (115 %), Très grande (130 %) (2026-12-10) |
| F-041 | L'app est utilisable au clavier et avec un lecteur d'écran, contrastes suffisants (WCAG AA) | 🟠 | ✅ | M5.3 | Clavier, contrastes AA et règles axe-core vérifiés sur 19 écrans ; essai VoiceOver sur iPhone fait par l'utilisateur (2026-12-10) |
| F-042 | Une page de réglages regroupe le chrono par défaut, le thème et la taille du texte | 🟠 | ✅ | M5.1 | Lien « Réglages » en haut à droite ; chrono par défaut partagé avec l'écran de départ d'un examen (2026-12-10) |

## Mise en ligne et légal
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-043 | L'app est accessible en ligne à une adresse web | 🟠 | ✅ | M6.1 | En ligne depuis le 2026-12-10 : https://gerarbolo.github.io/code-training/ (GitHub Pages, mise en ligne automatique) ; essayée sur ordinateur et téléphone |
| F-044 | Mentions légales et politique de confidentialité sont consultables | 🟠 | ✅ | M6.2 | Écrans ouverts depuis Réglages (2026-12-10) ; éditeur sous le nom de l'app ; adresse de contact à fournir (`CONTACT_EMAIL`) |
| F-045 | L'app précise qu'elle n'est pas une banque officielle et que les règles peuvent évoluer | 🟠 | ✅ | M4.3 | Repris du cahier (p. 1 et 6) : écran `/sources` et ligne en bas de l'Accueil |

## Plus tard
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-046 | Un moniteur d'auto-école suit la progression de ses élèves | ⚪ | 📝 | M7 | Piste de revenus |
| F-047 | Une partie du contenu est payante (freemium ou abonnement) | ⚪ | 📝 | M7 | Modèle non décidé |
| F-048 | L'app est disponible dans d'autres langues | ⚪ | 📝 | M7 | Textes d'interface centralisés dès le départ |
| F-052 | Un rappel quotidien invite à s'entraîner (ex. 19 h) | ⚪ | 📝 | M7 | Demande les notifications du téléphone (décidé le 2026-12-09 : plus tard) |

## Hors périmètre
- Vidéos de situations (le cahier est textuel ou schématique).
- Lecture audio des questions : proposée, non retenue pour l'instant.
- Application native dans les stores (App Store, Play Store) : la PWA suffit pour la V1.

## Questions ouvertes
- **Thèmes** : le PDF ne donne pas le thème de chaque question. Le classement actuel est déduit (8 thèmes sur 10 respectent « 4 par série »). Le fichier source du cahier permettrait un classement exact.
- Nom définitif de l'app (« Code Training » provisoire).
- Modèle économique (gratuit, freemium, payant).
- Usage : personnel, pas de publication prévue (décision du 2026-12-10) ; comptes reportés en M7 (Supabase si repris). Hébergeur : GitHub Pages.
- Visibilité sur Google : app cachée pour l'instant (`noindex`, choix du 2026-12-10) ; à revoir quand le nom définitif sera choisi.
- Adresse de contact des textes légaux (`CONTACT_EMAIL`, `src/lib/contact.ts`), peut-être la même que celle des signalements.
- Adresse e-mail qui reçoit les signalements d'erreur (canal décidé le 2026-12-10 : e-mail pré-rempli ; à renseigner dans `REPORT_EMAIL`, `src/lib/errorReport.ts`).
- Calcul exact de l'indice « prêt pour l'examen ».
