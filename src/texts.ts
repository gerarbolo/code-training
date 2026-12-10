// Tous les textes affichés par l'interface, regroupés ici.
// Règle du projet : aucun texte en dur dans les composants, pour pouvoir
// corriger un libellé en un seul endroit et traduire l'app plus tard (F-048).

import type { LegalSection } from './components/LegalSections'
import type { TextSize, ThemeChoice } from './lib/appearance'
import type { Attempt } from './lib/attempt'
import type { TimerMode } from './lib/examSession'
import type { IllustratedQuestionId } from './lib/illustrations'
import type { SignFamily } from './lib/signLexicon'
import type { TrainingTopic } from './lib/trainingTopic'
import type { ThemeId } from './types/content'

// Numéro de série sur deux chiffres, comme dans le cahier : 1 → « 01 »
const formatSeriesNumber = (no: number) => String(no).padStart(2, '0')

export const texts = {
  appName: 'Code Training',

  // Nom d'un examen : « Série 07 », ou « Examen aléatoire » (seriesNo = null)
  // Titre de l'onglet du navigateur (M5.3) : « Séries · Code Training », ou le nom seul
  pageTitle: (pageTitle: string | null) =>
    pageTitle === null ? texts.appName : `${pageTitle} · ${texts.appName}`,

  examTitle: (seriesNo: number | null) =>
    seriesNo === null ? 'Examen aléatoire' : `Série ${formatSeriesNumber(seriesNo)}`,

  // Nom d'une séance selon son sujet (lib/trainingTopic.ts), dans l'historique, la carte de
  // reprise et le bilan : « Entraînement · Premiers secours », « Révision des erreurs »…
  trainingTitle: (topic: TrainingTopic | null) => {
    if (topic === 'erreurs') return 'Révision des erreurs'
    if (topic === 'a-revoir') return 'Révision espacée'
    if (topic === 'test-niveau') return 'Test de niveau'
    if (topic === null) return 'Entraînement' // fiche d'historique sans sujet reconnu
    return `Entraînement · ${texts.themes[topic]}`
  },

  // Nom d'une ligne de l'historique : l'examen, ou la séance d'entraînement (`topic`)
  attemptTitle: (attempt: Pick<Attempt, 'kind' | 'seriesNo'>, topic: TrainingTopic | null) =>
    attempt.kind === 'exam' ? texts.examTitle(attempt.seriesNo) : texts.trainingTitle(topic),

  // Pourcentage, ex. « 74 % » (espace insécable avant %, pour ne pas le couper en fin de ligne)
  percent: (value: number) => `${value}\u00a0%`,

  nav: {
    home: 'Accueil',
    series: 'Séries',
    themes: 'Thèmes',
    history: 'Historique',
    mainLabel: 'Navigation principale',
    settings: 'Réglages',
  },

  home: {
    title: 'Entraînez-vous au code de la route',
    intro: (passMark: number) =>
      `80 examens blancs de 40 questions, comme le jour de l’épreuve. Il faut ${passMark} bonnes réponses sur 40 pour réussir.`,
    startFirstSeries: 'Commencer la Série 01',
    seeAllSeries: 'Voir toutes les séries',
    startRandomExam: 'Examen aléatoire',
    // Ex. « 500 questions · 80 séries »
    contentSummary: (questionCount: number, seriesCount: number) =>
      `${questionCount} questions · ${seriesCount} séries`,
  },

  // Date de l'examen et rythme conseillé (F-020), en haut de l'Accueil
  examDate: {
    emptyTitle: 'Vous connaissez la date de votre examen\u00a0?',
    emptyDetails: 'Indiquez-la\u00a0: l’app vous proposera un rythme de révision jusqu’au jour J.',
    add: 'Indiquer ma date',
    edit: 'Modifier',
    editLabel: 'Modifier la date de l’examen', // lu par les lecteurs d'écran
    // Ex. « Examen le 14 janvier » ; l'année n'est écrite que si ce n'est pas l'année en cours
    title: (date: Date, now: number) =>
      `Examen le ${new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: date.getFullYear() === new Date(now).getFullYear() ? undefined : 'numeric',
      }).format(date)}`,
    // Ex. « Dans 36 jours · centre de Lyon 3e »
    countdown: (daysLeft: number) =>
      daysLeft === 0 ? 'Aujourd’hui' : daysLeft === 1 ? 'Demain' : `Dans ${daysLeft} jours`,
    pastCountdown: 'Date passée',
    withPlace: (countdown: string, place: string) =>
      place ? `${countdown} · ${place}` : countdown,
    planLabel: 'Rythme conseillé\u00a0:',
    // Étapes du rythme (lib/examDate.ts) : conseil de l'app, le cahier n'en donne pas
    plans: {
      longTerm:
        '3 examens blancs par semaine, et un entraînement sur un thème faible (écran Thèmes).',
      month: '1 examen blanc par jour.',
      lastWeek: '1 examen blanc par jour, et la révision de vos erreurs.',
      eve: 'pas de nouvel examen blanc\u00a0; relisez les Repères essentiels et vos erreurs, puis reposez-vous.',
      today: 'pas de nouvel examen blanc, c’est le grand jour. Bonne chance\u00a0!',
      past: 'Votre examen est passé. Indiquez une nouvelle date si vous le repassez.',
    },
    planNote: 'Conseil de l’app, pas une règle officielle.',
    // Lien de la plaque la veille de l'examen, vers l'écran des Repères (M4.1)
    readKeyPoints: 'Relire les Repères essentiels',
    // Formulaire
    formTitle: 'Date de votre examen',
    dateLabel: 'Date de l’examen',
    placeLabel: 'Lieu (facultatif)',
    placeHint: 'Par exemple\u00a0: centre de Lyon 3e',
    save: 'Enregistrer',
    cancel: 'Annuler',
    clear: 'Effacer ma date',
    // Erreurs de saisie (lib/examDate.ts, getDateError)
    errors: {
      missing: 'Indiquez la date de votre examen.',
      past: 'Choisissez une date à partir d’aujourd’hui.',
    },
  },

  // Parcours guidé en 10 étapes (F-049), sur l'Accueil, d'après l'écran Parcours du prototype
  path: {
    title: 'Votre parcours',
    // Ex. « Étape 6 sur 10. Encore 2 étapes avant l'examen blanc. »
    summary: (stepNumber: number, stepCount: number, stepsBeforeExam: number) =>
      stepsBeforeExam > 0
        ? `Étape ${stepNumber} sur ${stepCount}. Encore ${stepsBeforeExam} ${stepsBeforeExam > 1 ? 'étapes' : 'étape'} avant l’examen blanc.`
        : `Étape ${stepNumber} sur ${stepCount}. L’examen blanc est débloqué.`,
    rule: 'Une étape est faite dès que vous terminez une séance sur son thème.',
    // Carte de l'étape en cours, ex. « ÉTAPE 6 · THÈME 6 »
    eyebrow: (stepNumber: number) => `Étape ${stepNumber} · thème ${stepNumber}`,
    // Taux du thème (F-018), ex. « Réussite : 38 % »
    rate: (percent: number) => `Réussite\u00a0: ${texts.percent(percent)}`,
    rateSoon: (answered: number, needed: number) =>
      `Réussite\u00a0: ${texts.themesPage.rateSoon(answered, needed)}`,
    start: 'C’est parti',
    // Les 10 étapes faites
    allDone: (stepCount: number) => `Les ${stepCount} étapes sont faites.`,
    doneEyebrow: 'Parcours terminé',
    doneTitle: 'Place aux examens blancs',
    // `target` = 38 (lib/readiness.ts), `total` = 40
    doneDetails: (target: number, total: number) =>
      `Visez ${target}/${total} ou plus sur plusieurs séries différentes, comme le conseille le cahier.`,
    startExam: 'Examen blanc aléatoire',
    // La route : liste des étapes lue par les lecteurs d'écran
    roadLabel: 'Les étapes du parcours',
    // Ex. « Étape 6, Premiers secours : en cours »
    stepLabel: (stepNumber: number, themeLabel: string, stateLabel: string) =>
      `Étape ${stepNumber}, ${themeLabel}\u00a0: ${stateLabel}`,
    stepStates: { done: 'faite', current: 'en cours', todo: 'à venir' },
    examLocked: (unlockStep: number) => `Examen blanc à l’étape ${unlockStep}`,
    examUnlocked: 'Examen blanc débloqué',
  },

  // Écran « Repères et conseils » (F-021, F-022) : fiches et conseils du cahier, mot pour mot
  guide: {
    title: 'Repères et conseils',
    intro: 'Les fiches et les conseils du cahier Code Training.',
    keyPointsTitle: 'Repères essentiels',
    // Phrase du cahier sous ce titre (p. 3), mot pour mot (vérifiée par npm run check)
    keyPointsIntro: 'À relire entre les séries, pas pendant une simulation.',
    tipsTitle: 'Conseils du cahier',
    tipsNote:
      'Ces conseils sont écrits pour le cahier papier\u00a0: dans l’app, vos réponses sont notées et votre score est calculé automatiquement.',
    // Conseils numérotés comme dans le cahier, ex. « 1. Travailler en conditions d’examen »
    tipTitle: (number: number, title: string) => `${number}. ${title}`,
    // Liens vers l'écran, depuis l'Accueil et le bilan d'un examen
    open: 'Repères et conseils',
    readAfterExam: 'Relire les Repères essentiels',
    // Lien vers le lexique, en haut de l'écran (M4.2)
    openSigns: 'Lexique des panneaux',
  },

  // Sources officielles et limites (F-024, F-045, M4.3)
  sources: {
    title: 'Sources et limites',
    // F-045 : repris du cahier p. 1 (« Ce cahier n’est pas une banque officielle. Les situations
    // sont textuelles ou schématiques, sans vidéo. »), « cahier » devenu « app »
    warning:
      'Cette app n’est pas une banque officielle. Les situations sont textuelles ou schématiques, sans vidéo.',
    // Sous-titre du cahier p. 6, mot pour mot
    listTitle: 'Références réglementaires et pédagogiques',
    // Ex. « Service Public • vitesse au volant », comme dans le cahier
    sourceName: (organisme: string, titre: string) => `${organisme} • ${titre}`,
    linksExplanation:
      'Dans les corrections, une question est reliée à l’une de ces sources quand elle porte clairement sur son sujet. Les autres renvoient à cet écran.',
    noteTitle: 'Limites',
    // Lu par les lecteurs d'écran après un lien qui s'ouvre à côté de l'app
    newTab: '(s’ouvre dans un nouvel onglet)',
    // Accès : écran Repères et conseils, ligne en bas de l'Accueil
    open: 'Sources et limites',
    homeDisclaimer: 'Cette app n’est pas une banque officielle et les règles peuvent évoluer.',
    // Sous l'explication d'une correction
    // Crédits des images (F-035, M4.5), en bas de l'écran ; tenus à jour avec Docs/CREDITS.md
    creditsTitle: 'Crédits des images',
    creditSigns: (count: number) =>
      `Panneaux (${count} dessins)\u00a0: issus du cahier Code Training.`,
    creditSchemas: (count: number) =>
      `Schémas des questions de situation (${count})\u00a0: dessinés pour l’app Code Training.`,
    learnMore: 'Pour en savoir plus\u00a0:',
    allSources: 'les sources officielles et les limites de l’app',
  },

  // Texte alternatif des schémas (F-034, M4.5) : décrit la scène sans donner la réponse
  illustrations: {
    Q0004:
      'Schéma\u00a0: voyant rouge allumé au tableau de bord, un thermomètre au-dessus de vagues.',
    Q0176:
      'Schéma\u00a0: voyant rouge allumé au tableau de bord, un point d’exclamation dans un cercle entre deux arcs.',
    Q0217:
      'Schéma\u00a0: voyant rouge allumé au tableau de bord, une burette d’huile avec une goutte.',
    Q0328:
      'Schéma vu de dessus\u00a0: route à double sens avec une ligne mixte, la ligne continue du côté de ma voiture, qui suit une autre voiture.',
    Q0252:
      'Schéma vu de dessus\u00a0: route à double sens avec une ligne continue, ma voiture derrière un cycliste au bord de la chaussée.',
    Q0085:
      'Schéma\u00a0: feu tricolore au rouge, avec à sa droite une flèche orange clignotante tournée vers la droite.',
    Q0271:
      'Schéma\u00a0: passage à niveau, croix de Saint-André avec son feu rouge qui clignote, demi-barrière levée.',
    Q0204:
      'Schéma vu de dessus\u00a0: ma voiture arrive à un carrefour à sens giratoire signalé par un cédez-le-passage\u00a0; deux voitures circulent sur l’anneau.',
    Q0344:
      'Schéma vu de dessus\u00a0: intersection sans panneau ni marquage\u00a0; ma voiture arrive par le bas, une autre voiture arrive par la droite.',
  } satisfies Record<IllustratedQuestionId, string>,

  // Signaler une erreur (F-025, M4.4) : bouton sous l'explication, e-mail déjà rédigé
  report: {
    button: 'Signaler une erreur',
    // Lu par les lecteurs d'écran : le bouton ouvre une autre app
    opensMail: '(ouvre votre messagerie)',
    subject: (questionId: string) => `Code Training\u00a0: erreur possible, question ${questionId}`,
    // `position` : place de la question vue par l'utilisateur, ex. « Question 12 sur 40 »
    body: (questionId: string, position: string, statement: string) =>
      [
        'Bonjour,',
        '',
        'Je signale une erreur possible dans cette question\u00a0:',
        `${questionId} (${position})`,
        `«\u00a0${statement}\u00a0»`,
        '',
        'Ce qui me semble faux ou peu clair\u00a0:',
        '',
        '',
      ].join('\n'),
  },

  // Lexique des panneaux (M4.2)
  signs: {
    title: 'Lexique des panneaux',
    intro: (count: number) => `Les ${count} panneaux du cahier, avec leur explication.`,
    // Les familles ne viennent pas du cahier : on dit d'où elles viennent
    familiesSource:
      'Rangés par famille, comme dans l’Instruction interministérielle sur la signalisation routière.',
    searchLabel: 'Chercher un panneau',
    // Espaces insécables (\u00a0) dans les guillemets : « ne reste pas seul en fin de ligne
    searchHint: 'Un mot ou un nombre, par exemple «\u00a0stationnement\u00a0» ou «\u00a090\u00a0».',
    resultCount: (count: number) => (count > 1 ? `${count} panneaux` : `${count} panneau`),
    noResult: (query: string) => `Aucun panneau ne correspond à «\u00a0${query}\u00a0».`,
    families: {
      danger: 'Danger',
      priority: 'Intersection et priorité',
      prohibition: 'Interdiction',
      obligation: 'Obligation',
      endOfProhibition: 'Fin d’interdiction',
      indication: 'Indication',
    } satisfies Record<SignFamily, string>,
    backToGuide: 'Retour à Repères et conseils',
  },

  seriesList: {
    title: 'Les 80 séries',
    intro: 'Chaque série reprend 40 questions du cahier, dans l’ordre du cahier.',
    seriesLabel: (no: number) => `Série ${formatSeriesNumber(no)}`,
    questionCount: (count: number) => `${count} questions`,
    // Badge d'une série déjà passée (F-016), avec le meilleur score
    badgePassed: (score: number, total: number) => `${score}/${total}`,
    badgeDone: (score: number, total: number) => `Faite · ${score}/${total}`,
    // Version lue par les lecteurs d'écran (le ✓ seul ne suffit pas)
    badgePassedLabel: (score: number, total: number) =>
      `Réussie, meilleur score ${score} sur ${total}`,
    badgeDoneLabel: (score: number, total: number) =>
      `Faite, pas encore réussie, meilleur score ${score} sur ${total}`,
  },

  // Écran Thèmes (F-011), d'après Themes.html du prototype
  themesPage: {
    title: 'Thèmes',
    // `size` : nombre de questions d'une séance (TRAINING_SIZE)
    intro: (size: number) =>
      `Touchez un thème pour vous entraîner sur ${size} questions, avec la correction après chacune.`,
    // Ex. « 53 questions »
    questionCount: (count: number) => `${count} questions`,
    ratesHint:
      'Le pourcentage\u00a0: vos réponses justes dans le thème, examens et entraînements compris.',
    // Avant 5 réponses, ex. « taux après 5 réponses (2 pour l'instant) »
    rateSoon: (answered: number, needed: number) =>
      `taux après ${needed} réponses (${answered} pour l’instant)`,
    weak: 'Point faible',
  },

  // Séance d'entraînement par thème (F-011, F-050), d'après Entrainement.html du prototype
  training: {
    loading: 'Préparation de la séance…',
    unknownTheme: 'Ce thème n’existe pas.',
    backToThemes: 'Retour aux thèmes',
    // Petit titre au-dessus du thème, ex. « ENTRAÎNEMENT · THÈME 6 »
    kicker: (themeNumber: number) => `Entraînement · thème ${themeNumber}`,
    // Ex. « Premiers secours · 5 bonnes sur 7 »
    score: (themeLabel: string, correct: number, answered: number) =>
      answered === 0
        ? themeLabel
        : `${themeLabel} · ${correct} ${correct > 1 ? 'bonnes' : 'bonne'} sur ${answered}`,
    // Avancement, ex. « 7/20 », et sa version lue
    progress: (number: number, total: number) => `${number}/${total}`,
    progressLabel: (number: number, total: number) => `Question ${number} sur ${total}`,
    pause: 'Mettre la séance en pause',
    check: 'Vérifier',
    next: 'Question suivante',
    seeResult: 'Voir le bilan',
    // Verdict de la question, juste après « Vérifier » (annoncé par les lecteurs d'écran)
    correct: 'Bonne réponse',
    wrong: 'Mauvaise réponse',
    remember: 'À retenir.',
  },

  // Révision des erreurs (F-012) : carte sur l'écran Thèmes et en-tête de la séance
  mistakes: {
    eyebrow: 'À revoir',
    title: 'Mes erreurs',
    // Ex. « 12 questions ratées. Chacune sort de la liste dès que vous la réussissez. »
    details: (count: number) =>
      `${count} ${count > 1 ? 'questions ratées' : 'question ratée'}. Chacune sort de la liste dès que vous la réussissez.`,
    review: 'Réviser',
    // En-tête de la séance : symbole du carré rouge (à la place du numéro de thème) et sur-titre
    badge: '!',
    kicker: 'Révision des erreurs',
    empty: 'Aucune erreur à revoir',
    emptyDetails:
      'Les questions ratées en examen ou en entraînement apparaîtront ici, jusqu’à ce que vous les réussissiez.',
  },

  // Répétition espacée (F-013) : carte « À revoir aujourd'hui » et en-tête de la séance
  dueReview: {
    eyebrow: 'Répétition espacée',
    title: 'À revoir aujourd’hui',
    // Ex. « 5 questions reviennent aujourd'hui pour vérifier qu'elles sont acquises. »
    details: (count: number) =>
      count > 1
        ? `${count} questions reviennent aujourd’hui pour vérifier qu’elles sont acquises.`
        : '1 question revient aujourd’hui pour vérifier qu’elle est acquise.',
    review: 'Réviser',
    badge: '↻',
    kicker: 'Révision espacée',
    label: 'À revoir',
    empty: 'Rien à revoir aujourd’hui',
    // `days` : délais de rappel (REVIEW_INTERVALS_DAYS), ex. « 1, 3, 7, 15 puis 30 jours »
    emptyDetails: (days: number[]) =>
      `Une question ratée puis réussie revient après ${days.slice(0, -1).join(', ')} puis ${days.at(-1)} jours, pour vérifier qu’elle est acquise.`,
  },

  // Test de niveau (F-014) : carte de l'Accueil, en-tête des questions et conseil du bilan
  levelTest: {
    eyebrow: 'Test de niveau',
    title: 'Faites le point',
    // Ex. « 40 questions, 4 par thème, … »
    details: (count: number, perTheme: number) =>
      `${count} questions, ${perTheme} par thème, avec la correction après chacune. À la fin, l’app vous dit par quel thème commencer.`,
    start: 'Commencer le test',
    // Test commencé puis quitté, ex. « Test en cours : question 12 sur 40. »
    inProgress: (number: number, total: number) =>
      `Test en cours\u00a0: question ${number} sur ${total}.`,
    resume: 'Reprendre le test',
    badge: '?',
    kicker: (themeCount: number) => `Test de niveau · ${themeCount} thèmes`,
    label: 'Test de niveau',
    adviceEyebrow: 'Conseil',
    // Ex. « Commencez par : Premiers secours »
    adviceTitle: (themeLabel: string) => `Commencez par\u00a0: ${themeLabel}`,
    adviceDetails: (correct: number, total: number) =>
      `Votre score le plus bas\u00a0: ${correct} ${correct > 1 ? 'bonnes réponses' : 'bonne réponse'} sur ${total}.`,
    adviceAction: 'M’entraîner sur ce thème',
    allGoodTitle: 'Tous les thèmes sont acquis',
    allGoodDetails: 'Aucune erreur\u00a0: passez un examen blanc, comme le jour J.',
    allGoodAction: 'Choisir une série',
    themesTitle: 'Vos thèmes, du plus faible au plus fort',
    themeScore: (correct: number, total: number) => `${correct}/${total}`,
    themeScoreLabel: (correct: number, total: number) =>
      `${correct} ${correct > 1 ? 'bonnes réponses' : 'bonne réponse'} sur ${total}`,
    backHome: 'Retour à l’accueil',
  },

  // Fenêtre de pause d'une séance (F-050), d'après Pause.html du prototype
  pause: {
    title: 'Séance en pause',
    position: (number: number, total: number) => `Question ${number} sur ${total}`,
    message:
      'Votre séance est gardée\u00a0: vous pourrez la reprendre plus tard depuis l’écran Thèmes.',
    messageHome:
      'Votre test est gardé\u00a0: vous pourrez le reprendre plus tard depuis l’Accueil.',
    resume: 'Reprendre la séance',
    restart: 'Recommencer depuis le début',
    restartConfirm: 'Recommencer la séance\u00a0? Les réponses déjà données seront effacées.',
    quit: 'Quitter la séance',
  },

  // Bilan d'une séance d'entraînement
  trainingResult: {
    heading: 'Séance terminée',
    // Ex. « 15 bonnes réponses sur 20 »
    summary: (score: number, total: number) =>
      `${score} ${score > 1 ? 'bonnes réponses' : 'bonne réponse'} sur ${total}`,
    allCorrect: 'Aucune erreur\u00a0: bravo\u00a0!',
    // Ex. « 5 erreurs : la correction les reprend. »
    errors: (count: number) =>
      `${count} ${count > 1 ? 'erreurs' : 'erreur'}\u00a0: la correction ${count > 1 ? 'les' : 'la'} reprend.`,
    seeCorrection: 'Voir la correction',
    newSession: 'Nouvelle séance sur ce thème',
    newReview: 'Nouvelle révision', // révision des erreurs ou espacée
    backToThemes: 'Retour aux thèmes',
  },

  // Carte « Entraînement en cours » sur l'écran Thèmes (F-050)
  currentTraining: {
    eyebrow: 'Entraînement en cours',
    details: (number: number, total: number) => `Question ${number} sur ${total}`,
    resume: 'Reprendre',
    abandon: 'Abandonner',
    abandonConfirm: 'Abandonner la séance en cours\u00a0? Ses réponses seront effacées.',
    // Lancer un autre thème ou la révision des erreurs pendant une séance en cours
    replaceConfirm: (title: string) =>
      `Une séance est en cours (${title}). Commencer celle-ci l’abandonnera. Continuer\u00a0?`,
    // Même situation, quand on arrive sans passer par un bouton (geste « retour », adresse)
    conflictTitle: 'Une séance est déjà en cours',
    conflictDetails: (title: string) =>
      `La séance «\u00a0${title}\u00a0» n’est pas terminée. Commencer la nouvelle l’abandonnera.`,
    conflictResume: 'Reprendre la séance en cours',
    conflictStart: 'Commencer la nouvelle séance',
  },

  // Historique des examens terminés (F-015), d'après l'écran Examens du prototype
  history: {
    title: 'Historique',
    loading: 'Chargement de l’historique…',
    examCount: (count: number) => (count > 1 ? 'examens passés' : 'examen passé'),
    bestScore: 'meilleur score',
    lastScore: 'dernier score',
    // Tuile sans examen : tiret affiché, « aucun » lu par les lecteurs d'écran
    noScore: '–',
    noScoreLabel: 'aucun',
    // Jours d'entraînement de suite (F-051), ex. « 6 jours de suite »
    streak: (days: number) => (days > 1 ? 'jours de suite' : 'jour de suite'),
    listTitle: 'Examens et entraînements',
    empty:
      'Rien pour l’instant\u00a0: les examens et les entraînements que vous terminez apparaîtront ici.',
    emptyAction: 'Choisir une série',
    // Ex. « 9 déc. 2026, 14:32 » (format court : la ligne tient sur un téléphone)
    date: (timestamp: number) =>
      new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(
        timestamp,
      ),
    // Ex. « 9 déc. 2026, 14:32 · 20 s par question »
    details: (date: string, timerLabel: string) => `${date} · ${timerLabel}`,
    passed: 'Réussi',
    failed: 'Échoué',
    // Étiquette des séances d'entraînement (pas de « réussi » : il n'y a pas de seuil)
    training: 'Entraînement',
    score: (score: number, total: number) => `${score}/${total}`,
    scoreLabel: (score: number, total: number) => `Score\u00a0: ${score} sur ${total}`,
    backToHistory: 'Retour à l’historique',
    notFound: 'Cet examen n’est pas dans l’historique de cet appareil.',
  },

  // Courbe des scores d'examen en tête de l'historique (F-017)
  scoreChart: {
    title: 'Vos derniers examens',
    tooFew: (minimum: number) =>
      `La courbe de vos scores apparaîtra à partir de ${minimum} examens blancs.`,
    // Examen montré sous le doigt (le dernier par défaut), après son score : « Série 07 · 9 déc. 2026, 14:32 »
    readoutDetails: (title: string, date: string) => `${title} · ${date}`,
    // Lu par les lecteurs d'écran en arrivant sur la courbe
    label: (count: number, lastScore: number, total: number) =>
      `Courbe des ${count} derniers examens, dernier score ${lastScore} sur ${total}. Flèches gauche et droite\u00a0: parcourir les examens.`,
    passMark: (passMark: number, total: number) => `Seuil de réussite\u00a0: ${passMark}/${total}`,
  },

  // Indice « prêt pour l'examen » (F-019) en tête de l'historique ; `target` = 38, `total` = 40
  readiness: {
    title: 'Prêt pour l’examen\u00a0?',
    noExam: 'Passez un examen blanc pour obtenir votre indice de préparation.',
    // Après le pourcentage (texts.percent) : « 82 % préparation », comme le prototype
    percentCaption: 'préparation',
    // Ex. « Moyenne des 5 derniers examens : 31/40, pour un objectif de 38 »
    average: (average: number, total: number, count: number, target: number) =>
      count > 1
        ? `Moyenne des ${count} derniers examens\u00a0: ${average}/${total}, pour un objectif de ${target}.`
        : `Votre examen\u00a0: ${average}/${total}, pour un objectif de ${target}.`,
    // Ex. « 2 sur 3 séries différentes à 38/40 ou plus »
    seriesProgress: (count: number, needed: number, target: number, total: number) =>
      `${count} sur ${needed} séries différentes à ${target}/${total} ou plus`,
    // Liste des séries qui comptent, ex. « Série 07 : 39/40 »
    qualifyingTitle: 'Séries réussies à ce niveau\u00a0:',
    qualifyingItem: (title: string, score: number, total: number) =>
      `${title}\u00a0: ${score}/${total}`,
    ready: 'Prêt pour l’examen',
    readyDetails: (needed: number, window: number) =>
      `${needed} séries différentes réussies à ce niveau parmi vos ${window} derniers examens, comme le conseille le cahier.`,
    notReady: (missing: number, window: number) =>
      `Encore ${missing} ${missing > 1 ? 'séries différentes' : 'série différente'} à ce niveau, parmi vos ${window} derniers examens, pour être prêt (conseil du cahier). Un examen aléatoire compte comme une série à part.`,
  },

  // Noms des 10 thèmes de l'épreuve (Docs/CONTENU.md).
  // Garder en accord avec THEMES dans tools/themes.mjs (utilisé pour le rapport d'extraction).
  themes: {
    circulation: 'Circulation routière',
    conducteur: 'Le conducteur',
    route: 'La route',
    usagers: 'Les autres usagers',
    notions: 'Notions diverses',
    secours: 'Premiers secours',
    vehicule: 'Prendre et quitter son véhicule',
    mecanique: 'Mécanique et équipements',
    securite: 'Sécurité du passager et du véhicule',
    environnement: 'Environnement',
  } satisfies Record<ThemeId, string>,

  exam: {
    unknownSeries: 'Cette série n’existe pas.',
    backToSeries: 'Retour aux séries',
    quit: 'Abandonner l’examen',
    quitConfirm: 'Abandonner l’examen\u00a0? Vos réponses seront effacées.',
    // Ex. « Question 3 sur 40 » (lu par les lecteurs d'écran)
    questionOf: (number: number, total: number) => `Question ${number} sur ${total}`,
    // Petit texte à côté du numéro rond, ex. « QUESTION SUR 40 »
    questionOfShort: (total: number) => `Question sur ${total}`,
    progressLabel: 'Avancement de l’examen',
    // Chrono affiché en minutes:secondes, ex. « 0:07 » ou « 29:41 »
    timerDisplay: (seconds: number) =>
      `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
    timerLabel: (seconds: number) =>
      seconds < 60
        ? `Temps restant\u00a0: ${seconds} secondes`
        : `Temps restant\u00a0: ${Math.floor(seconds / 60)} min ${seconds % 60} s`,
    // Texte alternatif neutre : il ne doit pas donner la réponse (CLAUDE.md, section 4)
    signAlt: 'Panneau de la question',
    answersLabel: 'Réponses\u00a0: une ou plusieurs à cocher',
    validate: 'Valider',
    // Navigation libre (chrono 30 min au total)
    previous: 'Précédente',
    next: 'Suivante',
    finish: 'Terminer',
    finishConfirm: (unanswered: number) =>
      unanswered === 0
        ? 'Terminer l’examen et voir le résultat\u00a0?'
        : `Terminer l’examen\u00a0? ${unanswered} question${unanswered > 1 ? 's' : ''} sans réponse.`,
  },

  // Écran « Prêt ? » avant un examen : choix du chrono (F-004)
  examStart: {
    summary: (count: number, passMark: number) =>
      `${count} questions · réussite à ${passMark}/${count}`,
    timerLegend: 'Chrono',
    timerModes: {
      perQuestion: {
        label: '20 s par question',
        hint: 'Comme le jour de l’examen\u00a0: pas de retour en arrière.',
      },
      global: {
        label: '30 min au total',
        hint: 'Vous pouvez revenir sur vos réponses avant de terminer.',
      },
      none: {
        label: 'Sans chrono',
        hint: 'Une question à la fois, prenez votre temps.',
      },
    } satisfies Record<TimerMode, { label: string; hint: string }>,
    // Présentation de l'examen aléatoire, sous son titre
    randomDescription: (perTheme: number) =>
      `Questions tirées au hasard dans la banque, ${perTheme} par thème, réponses mélangées.`,
    start: 'Commencer',
    // Lancer un autre examen alors qu'un examen est en cours l'abandonne ; `title` : examTitle
    replaceConfirm: (title: string) =>
      `Un examen est en cours (${title}). Commencer celui-ci l’abandonnera. Continuer\u00a0?`,
  },

  // Carte « Nouvel examen » en haut de la liste des séries (F-002), d'après le prototype
  newExam: {
    eyebrow: 'Au hasard',
    title: 'Nouvel examen',
    details: (count: number, perTheme: number) => `${count} questions · ${perTheme} par thème`,
    start: 'Commencer',
  },

  // Carte « Examen en cours » sur l'Accueil et la liste des séries (F-009)
  currentExam: {
    eyebrow: 'Examen en cours',
    // Ex. « Question 18 sur 40 · 20 s par question »
    details: (number: number, total: number, timerLabel: string) =>
      `Question ${number} sur ${total} · ${timerLabel}`,
    resume: 'Reprendre',
    abandon: 'Abandonner',
    abandonConfirm: 'Abandonner l’examen en cours\u00a0? Vos réponses seront effacées.',
  },

  result: {
    verdict: {
      green: 'Feu vert\u00a0!',
      orange: 'Feu orange',
      red: 'Feu rouge',
    },
    message: {
      green: 'Examen réussi\u00a0: avec ce score, vous auriez votre code.',
      orange: (missing: number) =>
        `Presque\u00a0! Il manque ${missing} ${missing > 1 ? 'points' : 'point'} pour réussir.`,
      red: (passMark: number) =>
        `Pas encore\u00a0: il faut ${passMark} bonnes réponses. La correction vous aidera à progresser.`,
    },
    scoreLabel: (score: number, total: number) => `Score\u00a0: ${score} sur ${total}`,
    passMark: (mark: number) => `Seuil ${mark}`,
    faults: (count: number) => (count > 1 ? 'fautes' : 'faute'),
    unanswered: 'sans réponse',
    // Conseil du cahier en fin de série (F-008)
    adviceTitle: 'Conseil de la série',
    seeCorrection: 'Voir la correction',
    backToSeries: 'Retour aux séries',
  },

  correction: {
    // `title` : nom de l'examen (examTitle), ex. « Correction · Série 07 »
    title: (title: string) => `Correction · ${title}`,
    errorCount: (count: number) => {
      if (count === 0) return 'Aucune erreur'
      return count > 1 ? `${count} erreurs` : '1 erreur'
    },
    filtersLabel: 'Questions affichées',
    filterErrors: (count: number) => `Erreurs (${count})`,
    filterAll: (count: number) => `Toutes (${count})`,
    backToResult: 'Retour au résultat',
    why: 'Pourquoi\u00a0?',
    correct: 'Juste',
    wrong: 'Faux',
    noAnswer: 'Aucune réponse donnée (temps écoulé).',
    // Précision lue par les lecteurs d'écran après chaque réponse proposée
    optionStatus: {
      checkedCorrect: 'bonne réponse cochée',
      checkedWrong: 'mauvaise réponse cochée',
      missed: 'bonne réponse oubliée',
      neutral: '',
    },
    backToSeries: 'Retour aux séries',
  },

  // Écran Réglages (F-039, F-040, F-042, M5.1)
  settings: {
    title: 'Réglages',
    intro: 'Chaque choix s’applique tout de suite et reste enregistré sur cet appareil.',
    themeLegend: 'Thème',
    themes: {
      auto: {
        label: 'Automatique',
        hint: 'Suit le réglage clair ou sombre de votre téléphone ou ordinateur.',
      },
      light: { label: 'Clair', hint: 'Fond sable et texte foncé, quelle que soit l’heure.' },
      dark: { label: 'Sombre', hint: 'Fond foncé, plus doux pour les yeux le soir.' },
    } satisfies Record<ThemeChoice, { label: string; hint: string }>,
    textSizeLegend: 'Taille du texte',
    textSizes: {
      normal: { label: 'Normale', hint: 'La taille prévue par l’app.' },
      large: { label: 'Grande', hint: 'Texte 15\u00a0% plus grand.' },
      xlarge: { label: 'Très grande', hint: 'Texte 30\u00a0% plus grand.' },
    } satisfies Record<TextSize, { label: string; hint: string }>,
    // Aide à l'installation (F-037, M5.2) : libellés vérifiés le 2026-12-10 ; ils changent selon
    // les versions d'iOS et de Chrome, d'où les deux noms possibles et la phrase de prudence
    installTitle: 'Installer l’app',
    installIntro:
      'Ajoutée à l’écran d’accueil, l’app s’ouvre en plein écran, comme une application. Après une première ouverture avec internet, elle marche aussi sans réseau, même en mode avion.',
    installPlatforms: [
      {
        name: 'Sur iPhone, avec Safari',
        steps: [
          'Touchez le bouton Partager (un carré avec une flèche vers le haut). Depuis iOS 26, il peut se trouver dans le menu «\u00a0…\u00a0».',
          'Choisissez «\u00a0Sur l’écran d’accueil\u00a0».',
          'Touchez «\u00a0Ajouter\u00a0».',
        ],
      },
      {
        name: 'Sur Android, avec Chrome',
        steps: [
          'Ouvrez le menu ⋮ en haut à droite.',
          'Choisissez «\u00a0Ajouter à l’écran d’accueil\u00a0» ou «\u00a0Installer l’application\u00a0».',
          'Confirmez avec «\u00a0Installer\u00a0».',
        ],
      },
    ],
    installNote: 'Les noms des menus peuvent varier un peu selon la version du téléphone.',
    timerLegend: 'Chrono par défaut',
    // Choix de l'utilisateur (2026-12-10) : un seul réglage, partagé avec l'écran de départ
    timerHint:
      'Présélectionné au début de chaque examen. Si vous en choisissez un autre avant un examen, il devient le nouveau chrono par défaut.',
    // Liens vers les textes légaux (F-044, M6.2), seulement ici (choix de l'utilisateur, 2026-12-10)
    legalTitle: 'Informations légales',
  },

  // Mentions légales et Confidentialité (F-044, M6.2). Choix de l'utilisateur du 2026-12-10 :
  // éditeur présenté sous le nom de l'app (édition non professionnelle, LCEN du 21 juin 2004),
  // liens depuis Réglages. Hébergeur et adresse IP : docs.github.com, vérifiés le 2026-12-10.
  legal: {
    updated: 'Dernière mise à jour\u00a0: 10\u00a0décembre 2026',
    noticeTitle: 'Mentions légales',
    noticeSections: [
      {
        title: 'Éditeur',
        content: ['Code Training est une application gratuite, éditée à titre non professionnel.'],
      },
      {
        title: 'Hébergement',
        content: [
          'L’app est hébergée par GitHub Pages, un service de GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, CA 94107, États-Unis.',
        ],
        link: { label: 'Site de GitHub', href: 'https://github.com' },
      },
      {
        title: 'Contenu',
        content: [
          'Les questions, les corrections et les dessins de panneaux viennent du cahier «\u00a0Code Training, 80 examens blancs corrigés\u00a0» de l’auteur de l’app. Les schémas des questions de situation ont été dessinés pour l’app.',
          'Ces contenus sont protégés par le droit d’auteur\u00a0: leur reproduction est interdite sans autorisation.',
        ],
      },
      {
        title: 'Limites',
        content: [
          'Cette app n’est pas une banque officielle. Les règles du code de la route peuvent évoluer\u00a0: en cas de doute, les sources officielles font foi.',
        ],
        link: { label: 'Sources et limites', href: '/sources' },
      },
    ] satisfies LegalSection[],
    privacyTitle: 'Confidentialité',
    privacySections: [
      {
        title: 'En bref',
        content: [
          'Code Training fonctionne sans compte et sans inscription. Rien de ce que vous faites dans l’app n’est envoyé à l’éditeur\u00a0: vos résultats et vos réglages restent sur votre appareil.',
        ],
      },
      {
        title: 'Ce que l’app garde sur votre appareil',
        content: [
          'Dans la mémoire de votre navigateur, uniquement pour que l’app fonctionne\u00a0:',
          [
            'vos examens et entraînements terminés (réponses, scores, dates)\u00a0;',
            'l’examen ou l’entraînement en cours, pour le reprendre\u00a0;',
            'la date et le lieu de votre examen, si vous les avez indiqués\u00a0;',
            'vos réglages\u00a0: thème, taille du texte, chrono par défaut\u00a0;',
            'les fichiers de l’app, pour qu’elle marche sans réseau.',
          ],
          'Pas de publicité, pas de cookie publicitaire, pas de mesure d’audience. Les polices de caractères sont intégrées à l’app\u00a0: aucune demande n’est envoyée à Google.',
        ],
      },
      {
        title: 'Effacer vos données',
        content: [
          'Pour tout effacer, supprimez les données de ce site dans les réglages de votre navigateur. Votre historique est alors perdu\u00a0: il n’en existe aucune copie ailleurs.',
        ],
      },
      {
        title: 'Hébergeur',
        content: [
          'Comme pour tout site publié sur GitHub Pages, GitHub enregistre l’adresse IP des visiteurs pour des raisons de sécurité. Ces données sont traitées par GitHub, selon sa déclaration de confidentialité.',
        ],
        link: {
          label: 'Déclaration de confidentialité de GitHub (en anglais)',
          href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
        },
      },
      {
        title: 'Signaler une erreur',
        content: [
          'Si vous signalez une erreur dans une question, l’app prépare un e-mail dans votre messagerie. Il n’est envoyé que si vous l’envoyez vous-même\u00a0: l’éditeur reçoit alors votre adresse e-mail et votre message, et ne s’en sert que pour traiter le signalement.',
        ],
      },
      {
        title: 'Vos droits',
        content: [
          'Vous pouvez adresser une réclamation à la CNIL, l’autorité française de protection des données.',
        ],
        link: { label: 'Site de la CNIL', href: 'https://www.cnil.fr' },
      },
    ] satisfies LegalSection[],
    // Partie affichée seulement quand CONTACT_EMAIL est rempli (src/lib/contact.ts)
    contactTitle: 'Contact',
    contactText: 'Pour joindre l’éditeur\u00a0:',
  },

  notFound: {
    title: 'Page introuvable',
    text: 'L’adresse demandée ne correspond à aucune page.',
    backHome: 'Retour à l’accueil',
  },
}
