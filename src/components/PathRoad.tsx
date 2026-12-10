// Route sinueuse du parcours (F-049), d'après l'écran Parcours du prototype : les 10 étapes
// en zigzag sur une route dessinée, et la plaque jaune « Examen blanc » entre les étapes 7 et 8.
// Étape faite : carré bleu « ✓ » ; en cours : carré vert avec son numéro ; à venir : rond
// rouge (la forme change, pas seulement la couleur). La route elle-même est un décor.

import { Link } from 'react-router'
import { RANDOM_EXAM_ID } from '../lib/examSubject'
import { EXAM_UNLOCK_STEP, type PathProgress, type PathStep } from '../lib/guidedPath'
import { texts } from '../texts'
import styles from './PathRoad.module.css'
import { QuestionNumber } from './QuestionNumber'
import { ThemeNumber } from './ThemeNumber'
import { WarningSign } from './WarningSign'

// Hauteur d'une ligne de la route, en pixels ; positions horizontales en % de la largeur
const ROW_HEIGHT = 76
const LEFT = 25
const RIGHT = 75
const MIDDLE = 50

// Un arrêt sur la route : une étape, ou la plaque de l'examen blanc
type Stop = { step: PathStep } | { step: null }

/** Les arrêts dans l'ordre : la plaque de l'examen blanc se place juste avant l'étape 8. */
function getStops(steps: PathStep[]): Stop[] {
  return steps.flatMap((step) =>
    step.number === EXAM_UNLOCK_STEP ? [{ step: null }, { step }] : [{ step }],
  )
}

/** Centre de l'arrêt n° `index` : étapes impaires à gauche, paires à droite, examen au milieu. */
function getPosition(stop: Stop, index: number) {
  const x = stop.step === null ? MIDDLE : stop.step.number % 2 === 1 ? LEFT : RIGHT
  return { x, y: index * ROW_HEIGHT + ROW_HEIGHT / 2 }
}

/** Tracé SVG qui relie les arrêts par des virages en S (tangentes verticales à chaque arrêt). */
function getRoadPath(points: { x: number; y: number }[]): string {
  return points
    .map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`
      const previous = points[index - 1]
      const middleY = (previous.y + point.y) / 2
      return `C ${previous.x} ${middleY}, ${point.x} ${middleY}, ${point.x} ${point.y}`
    })
    .join(' ')
}

type PathRoadProps = Pick<PathProgress, 'steps' | 'current' | 'isExamUnlocked'>

export function PathRoad({ steps, current, isExamUnlocked }: PathRoadProps) {
  const stops = getStops(steps)
  const points = stops.map(getPosition)
  const height = stops.length * ROW_HEIGHT
  const road = getRoadPath(points)

  return (
    <div className={styles.road} style={{ height }}>
      {/* Largeur en %, hauteur en pixels ; l'épaisseur du trait ne se déforme pas */}
      <svg
        className={styles.drawing}
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={road} className={styles.asphalt} vectorEffect="non-scaling-stroke" />
        <path d={road} className={styles.dashes} vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className={styles.stops} aria-label={texts.path.roadLabel}>
        {stops.map((stop, index) => (
          <li
            key={stop.step?.number ?? 'examen'}
            className={styles.stop}
            style={{ left: `${points[index].x}%`, top: points[index].y }}
          >
            {stop.step ? (
              <StepMarker step={stop.step} isCurrent={stop.step.number === current?.number} />
            ) : (
              <ExamPlate isUnlocked={isExamUnlocked} />
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Marque d'une étape, avec sa phrase pour les lecteurs d'écran. */
function StepMarker({ step, isCurrent }: { step: PathStep; isCurrent: boolean }) {
  const state = step.isDone ? 'done' : isCurrent ? 'current' : 'todo'
  return (
    <>
      {state === 'done' && <ThemeNumber number="✓" />}
      {state === 'current' && <ThemeNumber number={step.number} tone="go" />}
      {state === 'todo' && <QuestionNumber number={step.number} size="small" />}
      <span className="visually-hidden">
        {texts.path.stepLabel(
          step.number,
          texts.themes[step.themeId],
          texts.path.stepStates[state],
        )}
      </span>
    </>
  )
}

/** Plaque jaune de l'examen blanc : un lien vers un examen aléatoire une fois débloquée. */
function ExamPlate({ isUnlocked }: { isUnlocked: boolean }) {
  const content = (
    <>
      <WarningSign width={28} className={styles.sign} />
      {isUnlocked ? texts.path.examUnlocked : texts.path.examLocked(EXAM_UNLOCK_STEP)}
    </>
  )
  return isUnlocked ? (
    <Link to={`/examen/${RANDOM_EXAM_ID}`} className={`${styles.examPlate} ${styles.examLink}`}>
      {content}
    </Link>
  ) : (
    <span className={styles.examPlate}>{content}</span>
  )
}
