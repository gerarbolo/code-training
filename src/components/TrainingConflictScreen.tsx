// Écran affiché quand on ouvre une séance alors qu'une autre est en cours (une seule à la
// fois, F-050), en arrivant par le geste « retour » ou par l'adresse plutôt que par un bouton
// de l'app (qui, lui, demande confirmation : TrainingLink). Sans cet écran, la séance en cours
// était remplacée sans avertissement (audit n°02, BUG-01).

import type { TrainingTopic } from '../lib/trainingTopic'
import { texts } from '../texts'
import { Button } from './Button'
import { ButtonLink } from './ButtonLink'
import { MessageScreen } from './MessageScreen'

type TrainingConflictScreenProps = {
  savedTopic: TrainingTopic // sujet de la séance en cours
  onStartAnyway: () => void // abandonne la séance en cours et commence celle-ci
}

export function TrainingConflictScreen({ savedTopic, onStartAnyway }: TrainingConflictScreenProps) {
  return (
    <MessageScreen
      title={texts.currentTraining.conflictTitle}
      details={texts.currentTraining.conflictDetails(texts.trainingTitle(savedTopic))}
    >
      <ButtonLink to={`/entrainement/${savedTopic}`} variant="go">
        {texts.currentTraining.conflictResume}
      </ButtonLink>
      <Button variant="secondary" onClick={onStartAnyway}>
        {texts.currentTraining.conflictStart}
      </Button>
    </MessageScreen>
  )
}
