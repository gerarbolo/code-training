// Schéma d'une question de situation (F-034, M4.5), sous l'énoncé, quand la question en a un.
// Son texte alternatif décrit la scène dessinée sans donner la réponse.

import { illustrationPath, isIllustrated } from '../lib/illustrations'
import { toPublicUrl } from '../lib/publicUrl'
import { texts } from '../texts'
import styles from './QuestionIllustration.module.css'

type QuestionIllustrationProps = {
  questionId: string
}

export function QuestionIllustration({ questionId }: QuestionIllustrationProps) {
  if (!isIllustrated(questionId)) return null
  return (
    <img
      src={toPublicUrl(illustrationPath(questionId))}
      alt={texts.illustrations[questionId]}
      className={styles.image}
    />
  )
}
