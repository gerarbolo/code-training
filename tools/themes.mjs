// Classement des questions dans les 10 thèmes de l'épreuve théorique générale.
// Le PDF ne donne pas le thème de chaque question : on le déduit de mots-clés
// présents dans l'énoncé et l'explication. Les règles sont testées dans l'ordre ;
// la première qui correspond l'emporte. Les corrections manuelles (OVERRIDES)
// passent avant tout.
//
// Contrôle : le PDF annonce 4 questions par thème dans chaque série ; parse.mjs
// vérifie cette répartition et liste les séries qui s'en écartent.

// Les libellés affichés dans l'app sont dans src/texts.ts (themes) : garder les deux en accord.
export const THEMES = [
  { id: 'circulation', code: 'C', label: 'Circulation routière' },
  { id: 'conducteur', code: 'D', label: 'Le conducteur' },
  { id: 'route', code: 'R', label: 'La route' },
  { id: 'usagers', code: 'U', label: 'Les autres usagers' },
  { id: 'notions', code: 'N', label: 'Notions diverses' },
  { id: 'secours', code: 'P', label: 'Premiers secours' },
  { id: 'vehicule', code: 'Q', label: 'Prendre et quitter son véhicule' },
  { id: 'mecanique', code: 'M', label: 'Mécanique et équipements' },
  { id: 'securite', code: 'S', label: 'Sécurité du passager et du véhicule' },
  { id: 'environnement', code: 'E', label: 'Environnement' },
]

// Corrections manuelles : id de question → thème
export const OVERRIDES = {
  Q0012: 'securite', // enfant qui détache son harnais
  Q0016: 'mecanique', // vérification de la pression des pneus
  Q0048: 'environnement', // covoiturage
  Q0077: 'vehicule', // monter à bord d'une voiture peu connue
  Q0111: 'mecanique', // pression de pneu trop faible
  Q0148: 'vehicule', // réglage des rétroviseurs avant le départ
  Q0162: 'securite', // ceinture mal positionnée
  Q0207: 'usagers', // ballon et enfants
  Q0247: 'usagers', // voiture qui sort en marche arrière sans me voir
  Q0281: 'circulation', // voie réservée aux autobus
  Q0305: 'route', // route enneigée
  Q0314: 'conducteur', // téléphone à l'arrêt au feu (Stop & Start)
  Q0341: 'circulation', // sortie manquée sur autoroute
  Q0369: 'circulation', // stationnement avant un passage piéton
  Q0371: 'circulation', // sortie d'une propriété privée
  // Ajustements déduits de la contrainte « 4 questions par thème et par série »
  Q0011: 'environnement', // pression insuffisante → surconsommation
  Q0221: 'environnement', // pneus sous-gonflés → pertes énergétiques
  Q0093: 'environnement', // régulateur de vitesse sur autoroute
  Q0190: 'environnement', // frein moteur en descente (injection coupée)
  Q0105: 'environnement', // préparation de l'itinéraire
  Q0028: 'environnement', // restrictions locales de circulation (zones à faibles émissions)
  Q0017: 'mecanique', // équipements obligatoires
  Q0257: 'mecanique', // vitre arrière embuée
  Q0095: 'vehicule', // caméra de recul
  Q0119: 'vehicule', // tapis de sol sous la pédale
  Q0194: 'vehicule', // chargement des bagages avant le départ
  Q0235: 'vehicule', // pose du triangle
  Q0260: 'vehicule', // passager qui sort près d'une piste cyclable
  Q0037: 'conducteur', // aquaplaning
  Q0052: 'conducteur', // tunnel éclairé de jour
  Q0100: 'conducteur', // éblouissement en sortie de tunnel
  Q0196: 'conducteur', // feux sous une forte pluie
  Q0238: 'conducteur', // sommet de côte sans visibilité
  Q0250: 'conducteur', // animaux sauvages en forêt
  Q0277: 'conducteur', // soleil rasant
  Q0300: 'conducteur', // chaussée mouillée
  Q0339: 'conducteur', // longue descente
  Q0359: 'conducteur', // gravillons
  Q0372: 'conducteur', // virage serré
}

const RULES = [
  [
    'secours',
    /victime|secours|défibrillateur|arrêt cardiaque|samu|sapeurs-pompiers|urgence\b.*numéro|numéro.*urgence|plaie|saigne|blessé|inconsciente?|accident vient|témoin d'un accident|j'appelle les secours|poser un triangle/,
  ],
  [
    'environnement',
    /émission|écoconduite|consommation|déplacement actif|à pied|marcher|covoiturage|trajet partagé|climatisation|coffre de toit|porte-vélos|ralenti consomme|objets lourds dans mon coffre|énergie|électrique\. *$|voiture électrique|stop & start|regroupement des trajets|impact environnemental|régime maximal|conduite souple|anticip|circulation urbaine|feu est rouge à distance|plusieurs véhicules en circulation fluide/,
  ],
  // Calculs de distance parcourue et distance d'arrêt
  ['route', /avance pendant|distance d'arrêt/],
  // Inter-files : partage de la chaussée avec les deux-roues motorisés
  ['usagers', /inter-files/],
  [
    'conducteur',
    /alcool|cannabis|médicament|fatigue|somnolence|sommeil|paupières|bâille|émotion|contrarié|dispute|provoque|lunettes|vision|distraction|distraire|téléphone|notification|oreillette|mains libres|gps|itinéraire|consulte ses messages|picotements|longue nuit/,
  ],
  [
    'securite',
    /enfant|harnais|siège auto|bébé|ceinture|airbag|appuie-tête|transporte (un|une|des)|valise|bagages|objets|plage arrière|chien|passager avant|pieds sur le tableau|charge/,
  ],
  [
    'notions',
    /contrôle technique|contre-visite|procès-verbal|assurance|etg|épreuve théorique|code de la route|permis|droit de conduire|équipements sont obligatoires|vignette|vendre ma voiture|vendue à un particulier|montagne/,
  ],
  [
    'mecanique',
    /pneu|sculptures|voyant|surchauffe|pression d'huile|freinage automatique|\babs\b|\besp\b|régulateur|caméra|aide au maintien|essuie-glace|ampoule|feu stop|fuite|bruit anormal|frein moteur|pente en voiture thermique|longue pente|tapis de sol|témoin d'usure|hernie/,
  ],
  [
    'vehicule',
    /portière|coffre côté circulation|marche arrière|place de stationnement|stationné dans un parking|garage|quitter mon véhicule|quitte ma voiture|quitte une voiture|stationne ma voiture automatique|monte à bord|monte dans une voiture|m'installe au volant|rétroviseurs sont mal|givre|embuée|voiture automatique inconnue|bande d'arrêt d'urgence après une panne|propriété privée/,
  ],
  [
    'usagers',
    /cycliste|cavalier|piéton|moto|deux-roues|poids lourd|camion|bus\b|ambulance|police|dépannage|animaux|ballon|personne âgée|canne blanche|zone de rencontre|véhicule .* marche arrière .*ne pas me voir|sort en marche arrière/,
  ],
  // Règles de circulation précises, testées avant « route » (sinon « autoroute » l'emporte)
  [
    'circulation',
    /ce panneau|panneau stop|feu (tricolore|rouge|vert|orange|est)|flèche orange|priorit|carrefour|intersection|giratoire|agent m|ligne continue|ligne mixte|voie réservée|sens unique|restrictions locales|passage à niveau|stationner|stationne hors|manque ma sortie|terminé mon dépassement/,
  ],
  [
    'route',
    /brouillard|pluie|neige|verglas|glissante|aquaplan|mouillée|gravillons|tunnel|nuit|ébloui|soleil|sommet de côte|virage|distance de freinage|autoroute|forêt/,
  ],
  [
    'circulation',
    /panneau|feu|stop|priorit|carrefour|intersection|giratoire|agent|dépass|ligne continue|voie réservée|inter-files|changer de voie|sens unique|tourner à gauche|tourne à gauche|stationner|stationne|restrictions locales|passage à niveau|corridor/,
  ],
]

export function classify(q) {
  if (OVERRIDES[q.id]) return OVERRIDES[q.id]
  const text = `${q.statement} ‖ ${q.explanation}`.toLowerCase()
  for (const [theme, re] of RULES) if (re.test(text)) return theme
  return 'inconnu'
}
