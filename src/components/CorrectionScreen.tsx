// Écran de correction de l'examen (F-007) : nombre d'erreurs, filtre « Erreurs / Toutes »,
// puis une carte de correction par question.

import { useState } from 'react'
import type { QuestionResult } from '../lib/scoring'
import { useFocusOnChange } from '../lib/useFocusOnChange'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'
import { CorrectionCard } from './CorrectionCard'
import { CorrectionFilters, type CorrectionFilter } from './CorrectionFilters'
import { IconButton } from './IconButton'
import styles from './CorrectionScreen.module.css'

type CorrectionScreenProps = {
  title: string // nom de l'examen : « Série 07 » ou « Examen aléatoire »
  results: QuestionResult[] // correction de chaque question (lib/scoring.ts)
  onBack: () => void // retour à l'écran de résultat
  exitTo?: string // bouton du bas : vers les séries, ou vers l'historique pour un examen revu
  exitLabel?: string
}

export function CorrectionScreen({
  title,
  results,
  onBack,
  exitTo = '/series',
  exitLabel = texts.correction.backToSeries,
}: CorrectionScreenProps) {
  const errors = results.filter((result) => !result.isCorrect)
  // On montre d'abord les erreurs (le plus utile pour progresser), s'il y en a
  const [filter, setFilter] = useState<CorrectionFilter>(errors.length > 0 ? 'errors' : 'all')
  const shown = filter === 'errors' ? errors : results
  // Focus sur le titre à l'arrivée sur l'écran (annoncé par les lecteurs d'écran)
  const headingRef = useFocusOnChange()

  return (
    <section className={styles.screen}>
      <header className={styles.header}>
        <IconButton icon="←" label={texts.correction.backToResult} onClick={onBack} />
        <span className={styles.title}>{texts.correction.title(title)}</span>
      </header>

      <h1 ref={headingRef} tabIndex={-1} className={styles.heading}>
        {texts.correction.errorCount(errors.length)}
      </h1>

      {/* Sans erreur, le filtre « Erreurs » afficherait une liste vide : on montre tout directement */}
      {errors.length > 0 && (
        <CorrectionFilters
          filter={filter}
          errorCount={errors.length}
          totalCount={results.length}
          onChange={setFilter}
        />
      )}

      <ol className={styles.list}>
        {shown.map((result) => (
          <li key={result.number}>
            <CorrectionCard
              number={result.number}
              total={results.length}
              displayed={result.displayed}
              selected={result.selected}
              isCorrect={result.isCorrect}
            />
          </li>
        ))}
      </ol>

      <ButtonLink to={exitTo} variant="secondary">
        {exitLabel}
      </ButtonLink>
    </section>
  )
}
