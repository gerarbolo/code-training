// Carte « Vos derniers examens » en tête de l'historique (F-017) : la courbe des 20 derniers
// scores d'examen (ScoreChartPlot), l'examen choisi au-dessus (le dernier par défaut ;
// toucher la courbe ou, au clavier, les flèches gauche et droite en changent) et la légende
// du seuil dessous. Les mêmes valeurs sont dans la liste de l'historique, juste après :
// c'est l'équivalent en tableau de la courbe, sans toucher ni survoler.

import { useState, type KeyboardEvent } from 'react'
import type { Attempt } from '../lib/attempt'
import { PASS_MARK } from '../lib/scoring'
import { texts } from '../texts'
import { ScoreChartPlot } from './ScoreChartPlot'
import styles from './ScoreChart.module.css'

type ScoreChartProps = {
  exams: Attempt[] // du plus ancien au plus récent, au moins 2 (lib/progress.ts)
}

export function ScoreChart({ exams }: ScoreChartProps) {
  const lastIndex = exams.length - 1
  const [selectedIndex, setSelectedIndex] = useState(lastIndex)
  const selected = exams[selectedIndex]
  const last = exams[lastIndex]

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') {
      setSelectedIndex(Math.max(0, selectedIndex - 1))
    } else if (event.key === 'ArrowRight') {
      setSelectedIndex(Math.min(lastIndex, selectedIndex + 1))
    } else {
      return
    }
    event.preventDefault() // les flèches ne font pas défiler la page
  }

  return (
    <figure className={styles.card}>
      {/* Annoncé par les lecteurs d'écran quand on parcourt les examens au clavier */}
      <p className={styles.readout} aria-live="polite">
        <strong className={styles.score}>
          {texts.history.score(selected.score, selected.total)}
        </strong>{' '}
        {texts.scoreChart.readoutDetails(
          texts.examTitle(selected.seriesNo),
          texts.history.date(selected.finishedAt),
        )}
      </p>
      <div
        className={styles.focusArea}
        role="group"
        tabIndex={0}
        aria-label={texts.scoreChart.label(exams.length, last.score, last.total)}
        onKeyDown={handleKeyDown}
      >
        <ScoreChartPlot exams={exams} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
      </div>
      <figcaption className={styles.key}>
        <span className={styles.keyLine} aria-hidden="true" />
        {texts.scoreChart.passMark(PASS_MARK, last.total)}
      </figcaption>
    </figure>
  )
}
