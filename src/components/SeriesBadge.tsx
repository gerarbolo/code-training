// Badge d'une série déjà passée (F-016), avec son meilleur score : vert « ✓ 37/40 » si
// elle a été réussie au moins une fois, neutre « Faite · 31/40 » sinon.

import type { BestResult } from '../lib/attempt'
import { texts } from '../texts'
import { Pill } from './Pill'

export function SeriesBadge({ best }: { best: BestResult }) {
  const { bestScore, total } = best
  return best.isPassed ? (
    <Pill tone="success" icon="✓" label={texts.seriesList.badgePassedLabel(bestScore, total)}>
      {texts.seriesList.badgePassed(bestScore, total)}
    </Pill>
  ) : (
    <Pill tone="neutral" label={texts.seriesList.badgeDoneLabel(bestScore, total)}>
      {texts.seriesList.badgeDone(bestScore, total)}
    </Pill>
  )
}
