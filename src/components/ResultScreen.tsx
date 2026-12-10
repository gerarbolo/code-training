// Écran de résultat à la fin de l'examen (F-006) : verdict « feu vert / orange / rouge »,
// score sur 40 avec le seuil de réussite, nombre de fautes et de questions sans réponse,
// puis le conseil du cahier pour cette série (F-008).

import { Link } from 'react-router'
import { PASS_MARK, getVerdict, type Verdict } from '../lib/scoring'
import { useFocusOnChange } from '../lib/useFocusOnChange'
import { texts } from '../texts'
import { Button } from './Button'
import { ButtonLink } from './ButtonLink'
import { ResultStats } from './ResultStats'
import { ScoreBar } from './ScoreBar'
import { ScreenHeader } from './ScreenHeader'
import styles from './ResultScreen.module.css'

/** Message du bandeau selon le verdict : félicitations, points manquants ou encouragement. */
function getResultMessage(verdict: Verdict, score: number): string {
  if (verdict === 'green') return texts.result.message.green
  if (verdict === 'orange') return texts.result.message.orange(PASS_MARK - score)
  return texts.result.message.red(PASS_MARK)
}

type ResultScreenProps = {
  title: string // nom de l'examen : « Série 07 » ou « Examen aléatoire »
  score: number
  total: number
  unansweredCount: number // questions validées sans réponse (temps écoulé)
  advice: string | null // conseil de fin de série du cahier (null s'il n'y en a pas)
  exitTo?: string // bouton de sortie : vers les séries, ou vers l'historique pour un examen revu
  exitLabel?: string
  onShowCorrection: () => void
}

export function ResultScreen({
  title,
  score,
  total,
  unansweredCount,
  advice,
  exitTo = '/series',
  exitLabel = texts.result.backToSeries,
  onShowCorrection,
}: ResultScreenProps) {
  const verdict = getVerdict(score)
  // Focus sur le verdict à l'arrivée sur l'écran (annoncé par les lecteurs d'écran)
  const headingRef = useFocusOnChange()

  return (
    <section className={styles.screen}>
      <ScreenHeader title={title} />

      <h1 ref={headingRef} tabIndex={-1} className={styles.verdict}>
        {texts.result.verdict[verdict]}
      </h1>

      <p className={styles.score}>
        <span className="visually-hidden">{texts.result.scoreLabel(score, total)}</span>
        <span aria-hidden="true">
          <span className={styles.points}>{score}</span>
          <span className={styles.outOf}>/{total}</span>
        </span>
      </p>

      <ScoreBar score={score} total={total} verdict={verdict} />

      <div className={`${styles.message} ${styles[verdict]}`}>
        <p className={styles.messageInner}>{getResultMessage(verdict, score)}</p>
      </div>

      <ResultStats faults={total - score} unansweredCount={unansweredCount} />

      {/* Plaque jaune d'information (prototype) : la règle à retenir de la série */}
      {advice && (
        <aside className={styles.advice}>
          <h2 className={styles.adviceTitle}>{texts.result.adviceTitle}</h2>
          <p className={styles.adviceText}>{advice}</p>
        </aside>
      )}

      <div className={styles.actions}>
        <Button onClick={onShowCorrection}>{texts.result.seeCorrection}</Button>
        <ButtonLink to={exitTo} variant="secondary">
          {exitLabel}
        </ButtonLink>
        {/* Le cahier conseille de relire les Repères entre les séries (p. 3) */}
        <Link to="/reperes" className={`text-button ${styles.guideLink}`}>
          {texts.guide.readAfterExam}
        </Link>
      </div>
    </section>
  )
}
