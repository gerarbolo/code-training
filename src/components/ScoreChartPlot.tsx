// Dessin de la courbe des scores (F-017), en SVG fait main : une ligne de 2 px, un point
// par examen (le point choisi plus gros, avec un trait vertical), les repères 0, 20 et 40 et
// la ligne du seuil. Toucher, glisser ou survoler choisit l'examen le plus proche.
// Les abscisses sont en % de la largeur (la courbe suit la largeur de l'écran sans déformer
// les points), les ordonnées en pixels (hauteur fixe).

import type { PointerEvent } from 'react'
import type { Attempt } from '../lib/attempt'
import { PASS_MARK } from '../lib/scoring'
import styles from './ScoreChartPlot.module.css'

const HEIGHT = 200 // px
const PADDING_Y = 12 // px : place pour le point le plus haut et le plus bas (rayon + liseré)
const X_START = 4 // % : premier examen
const X_END = 96 // % : dernier examen
const GRID_SCORES = [0, 20, 40] // filets fins
const AXIS_SCORES = [40, PASS_MARK, 20, 0] // chiffres à gauche

type ScoreChartPlotProps = {
  exams: Attempt[] // du plus ancien au plus récent, au moins 2
  selectedIndex: number
  onSelect: (index: number) => void
}

export function ScoreChartPlot({ exams, selectedIndex, onSelect }: ScoreChartPlotProps) {
  const lastIndex = exams.length - 1
  const total = exams[0].total
  const x = (index: number) => `${X_START + (index / lastIndex) * (X_END - X_START)}%`
  const y = (score: number) => PADDING_Y + (1 - score / total) * (HEIGHT - 2 * PADDING_Y)

  // Examen le plus proche du doigt ou de la souris (pas besoin de viser le point)
  function selectNearest(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const percent = ((event.clientX - box.left) / box.width) * 100
    const index = Math.round(((percent - X_START) / (X_END - X_START)) * lastIndex)
    onSelect(Math.min(lastIndex, Math.max(0, index)))
  }

  return (
    <div className={styles.plot} style={{ height: HEIGHT }}>
      <div className={styles.axis} aria-hidden="true">
        {AXIS_SCORES.map((score) => (
          <span key={score} className={styles.tick} style={{ top: y(score) }}>
            {score}
          </span>
        ))}
      </div>
      <svg
        className={styles.svg}
        height={HEIGHT}
        aria-hidden="true"
        onPointerDown={selectNearest}
        onPointerMove={selectNearest}
      >
        {GRID_SCORES.map((score) => (
          <line key={score} className={styles.grid} x1="0" x2="100%" y1={y(score)} y2={y(score)} />
        ))}
        <line className={styles.passMark} x1="0" x2="100%" y1={y(PASS_MARK)} y2={y(PASS_MARK)} />
        <line
          className={styles.crosshair}
          x1={x(selectedIndex)}
          x2={x(selectedIndex)}
          y1="0"
          y2={HEIGHT}
        />
        {exams.slice(1).map((exam, index) => (
          <line
            key={exam.id}
            className={styles.line}
            x1={x(index)}
            y1={y(exams[index].score)}
            x2={x(index + 1)}
            y2={y(exam.score)}
          />
        ))}
        {exams.map((exam, index) => (
          <circle
            key={exam.id}
            className={styles.point}
            cx={x(index)}
            cy={y(exam.score)}
            r={index === selectedIndex ? 6 : 4}
          />
        ))}
      </svg>
    </div>
  )
}
