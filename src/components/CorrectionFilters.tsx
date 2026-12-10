// Pastilles « Erreurs (n) » / « Toutes (40) » de l'écran de correction.
// `aria-pressed` indique aux lecteurs d'écran laquelle est active.

import { texts } from '../texts'
import styles from './CorrectionFilters.module.css'

/** Questions affichées dans la correction : seulement les erreurs, ou toutes. */
export type CorrectionFilter = 'errors' | 'all'

type CorrectionFiltersProps = {
  filter: CorrectionFilter
  errorCount: number
  totalCount: number
  onChange: (filter: CorrectionFilter) => void
}

export function CorrectionFilters({
  filter,
  errorCount,
  totalCount,
  onChange,
}: CorrectionFiltersProps) {
  return (
    <div className={styles.filters} role="group" aria-label={texts.correction.filtersLabel}>
      <button
        type="button"
        className={styles.filter}
        aria-pressed={filter === 'errors'}
        onClick={() => onChange('errors')}
      >
        {texts.correction.filterErrors(errorCount)}
      </button>
      <button
        type="button"
        className={styles.filter}
        aria-pressed={filter === 'all'}
        onClick={() => onChange('all')}
      >
        {texts.correction.filterAll(totalCount)}
      </button>
    </div>
  )
}
