// Ligne « Pour en savoir plus » sous l'explication d'une correction (F-024, M4.3) : la source
// officielle de la question quand son sujet y correspond clairement, sinon l'écran
// « Sources et limites ». Utilisée dans la correction d'un examen et dans « À retenir ».

import { toPublicUrl } from '../lib/publicUrl'
import { getQuestionSource } from '../lib/questionSources'
import type { Question } from '../types/content'
import { texts } from '../texts'
import { NewTabLink } from './NewTabLink'
import styles from './SourceLink.module.css'

type SourceLinkProps = {
  question: Question
}

export function SourceLink({ question }: SourceLinkProps) {
  const source = getQuestionSource(question)
  return (
    <p className={styles.line}>
      {texts.sources.learnMore}{' '}
      {/* Lien vers /sources : lien ordinaire (nouvel onglet), hors du routeur, d'où toPublicUrl */}
      {source === null ? (
        <NewTabLink href={toPublicUrl('/sources')}>{texts.sources.allSources}</NewTabLink>
      ) : (
        <NewTabLink href={source.url}>
          {texts.sources.sourceName(source.organisme, source.titre)}
        </NewTabLink>
      )}
    </p>
  )
}
