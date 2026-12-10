// Source officielle d'une question (F-024, M4.3) : le cahier ne relie pas ses questions à ses
// 9 sources (p. 6). On relie une question à une source seulement quand son sujet correspond
// clairement à la page source, lue le 2026-12-10 (choix de l'utilisateur : « liens ciblés »).
// Les autres questions renvoient à l'écran « Sources et limites ».

import { getOfficialSources } from './content'
import type { OfficialSource, Question } from '../types/content'

// Une règle : l'adresse d'une source de sources.json et le sujet qui y mène, cherché dans
// l'énoncé et les bonnes réponses (pas dans l'explication, qui cite parfois un sujet voisin).
type SourceRule = {
  url: string
  topic: RegExp
}

// Dans l'ordre : la première règle qui correspond l'emporte (aucun chevauchement aujourd'hui,
// vérifié par npm run check). Sources sans règle : le module officiel (un quiz, sans règle
// écrite) et l'arrêté du 18 juillet 2019 (contenu non vérifié : Légifrance refuse la lecture
// automatique).
const SOURCE_RULES: SourceRule[] = [
  {
    // Service Public, vitesse au volant : limites par route, pluie, neige, visibilité < 50 m,
    // permis probatoire. Seulement les questions qui demandent la limite à respecter.
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F19460',
    topic: /km\/h.*(pluie|neige|brouillard|visibilité|probatoire)/i,
  },
  {
    // Sécurité routière, circulation inter-files
    url: 'https://www.securite-routiere.gouv.fr/actualites/la-securite-routiere-sensibilise-les-motards-au-sujet-des-regles-de-la-circulation-en',
    topic: /inter-?files/i,
  },
  {
    // Service Public, contrôle technique d'une voiture (premier contrôle, validité, contre-visite)
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2878',
    topic: /contrôle technique|contre-visite/i,
  },
  {
    // Service Public, ceinture et siège auto (enfants, airbag frontal passager, ceinture pour
    // tous). Pas « airbag » seul : la page ne parle pas de la posture des passagers.
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F628',
    topic: /ceinture|siège auto|dos à la route|airbag frontal passager|dispositif homologué/i,
  },
  {
    // Service Public, équipements obligatoires (gilet, triangle, pneus usés)
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F19459',
    topic: /gilet|triangle de présignalisation|témoin d['’]usure/i,
  },
  {
    // Code de la route, art. R412-12 : distance de sécurité d'au moins deux secondes
    url: 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051682619',
    topic: /pendant 2 secondes|distance de sécurité/i,
  },
  {
    // Croix-Rouge française, arrêt cardiaque : alerter, compressions, défibrillateur.
    // Pas « respire normalement » : une victime qui respire relève d'un autre geste.
    url: 'https://www.croix-rouge.fr/les-gestes-de-premiers-secours/arret-cardiaque',
    topic:
      /arrêt cardiaque|ne respire pas normalement|défibrillateur|compressions|inspirations rares/i,
  },
]

// Texte où l'on cherche le sujet : l'énoncé et les bonnes réponses de la question.
function topicText(question: Question): string {
  const goodOptions = question.options.filter((option) => question.answers.includes(option.key))
  return [question.statement, ...goodOptions.map((option) => option.text)].join(' ')
}

/** La source officielle d'une question, ou null si aucune ne correspond clairement. */
export function getQuestionSource(question: Question): OfficialSource | null {
  const text = topicText(question)
  const rule = SOURCE_RULES.find((candidate) => candidate.topic.test(text))
  if (rule === undefined) return null
  return getOfficialSources().find((source) => source.url === rule.url) ?? null
}

/** Nombre de règles qui correspondent à une question (contrôle : jamais plus d'une). */
export function countMatchingRules(question: Question): number {
  const text = topicText(question)
  return SOURCE_RULES.filter((rule) => rule.topic.test(text)).length
}
