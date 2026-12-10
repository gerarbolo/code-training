// Pastille sous le score d'une ligne de l'historique : « ✓ Réussi » ou « ✕ Échoué » pour un
// examen, « Entraînement » (neutre) pour une séance d'entraînement ou de révision.

import type { Attempt } from '../lib/attempt'
import { texts } from '../texts'
import { Pill } from './Pill'

export function AttemptOutcomePill({ attempt }: { attempt: Attempt }) {
  if (attempt.kind === 'training') {
    return <Pill tone="neutral">{texts.history.training}</Pill>
  }
  return attempt.isPassed ? (
    <Pill tone="success" icon="✓">
      {texts.history.passed}
    </Pill>
  ) : (
    <Pill tone="danger" icon="✕">
      {texts.history.failed}
    </Pill>
  )
}
