// Carte « Nouvel examen » (F-002), en haut de la liste des séries, d'après l'écran Examens
// du prototype : lance un examen aléatoire (écran « Prêt ? » puis tirage des 40 questions).

import { RANDOM_EXAM_ID } from '../lib/examSubject'
import { QUESTIONS_PER_THEME, RANDOM_EXAM_SIZE } from '../lib/randomExam'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'
import { InfoPanel } from './InfoPanel'

export function NewExamCard() {
  return (
    <InfoPanel
      eyebrow={texts.newExam.eyebrow}
      title={texts.newExam.title}
      details={texts.newExam.details(RANDOM_EXAM_SIZE, QUESTIONS_PER_THEME)}
    >
      <ButtonLink to={`/examen/${RANDOM_EXAM_ID}`} variant="go">
        {texts.newExam.start}
      </ButtonLink>
    </InfoPanel>
  )
}
