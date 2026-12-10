// Carte de révision en haut de l'écran Thèmes : « Mes erreurs » (F-012) ou « À revoir
// aujourd'hui » (répétition espacée, F-013). Panneau bleu nuit avec le nombre de questions
// et un bouton qui lance la séance de révision.

import type { TrainingTopic } from '../lib/trainingTopic'
import { InfoPanel } from './InfoPanel'
import { TrainingLink } from './TrainingLink'

type ReviewCardProps = {
  topic: TrainingTopic // séance lancée par le bouton (« erreurs » ou « a-revoir »)
  eyebrow: string
  title: string
  details: string // ex. « 3 questions ratées. … »
  actionLabel: string // ex. « Réviser »
}

export function ReviewCard({ topic, eyebrow, title, details, actionLabel }: ReviewCardProps) {
  return (
    <InfoPanel eyebrow={eyebrow} title={title} details={details}>
      <TrainingLink topic={topic}>{actionLabel}</TrainingLink>
    </InfoPanel>
  )
}
