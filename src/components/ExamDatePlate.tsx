// Plaque jaune « Examen le 14 janvier · Dans 36 jours · Lyon 3e » de l'Accueil, d'après le
// prototype (Profil.html), avec le rythme conseillé pour l'étape en cours (lib/examDate.ts).
// Sans date : une invitation à l'indiquer.

import { useId, type RefObject } from 'react'
import { Link } from 'react-router'
import { getDaysUntil, getRevisionPhase, parseDay, type ExamDate } from '../lib/examDate'
import { texts } from '../texts'
import styles from './ExamDatePlate.module.css'
import { WarningSign } from './WarningSign'

type ExamDatePlateProps = {
  examDate: ExamDate | null
  now: number
  onEdit: () => void
  editButtonRef: RefObject<HTMLButtonElement | null>
}

export function ExamDatePlate({ examDate, now, onEdit, editButtonRef }: ExamDatePlateProps) {
  const titleId = useId()
  // Jour de l'examen, ou null sans date (une date enregistrée est déjà vérifiée : parseExamDate)
  const day = examDate ? parseDay(examDate.date) : null

  return (
    <section className={styles.plate} aria-labelledby={titleId}>
      <WarningSign width={32} className={styles.sign} />
      <div className={styles.texts}>
        {examDate && day ? (
          <ExamDateDetails titleId={titleId} day={day} place={examDate.place} now={now} />
        ) : (
          <>
            <h2 id={titleId} className={styles.title}>
              {texts.examDate.emptyTitle}
            </h2>
            <p className={styles.plan}>{texts.examDate.emptyDetails}</p>
          </>
        )}
        <button
          ref={editButtonRef}
          type="button"
          className={`text-button ${styles.action}`}
          onClick={onEdit}
          aria-label={examDate ? texts.examDate.editLabel : undefined}
        >
          {examDate ? texts.examDate.edit : texts.examDate.add}
        </button>
      </div>
    </section>
  )
}

type ExamDateDetailsProps = {
  titleId: string // identifiant du titre, qui nomme la plaque
  day: Date
  place: string
  now: number
}

/** Date, compte à rebours (et lieu), puis le rythme conseillé pour l'étape en cours. */
function ExamDateDetails({ titleId, day, place, now }: ExamDateDetailsProps) {
  const daysLeft = getDaysUntil(day, now)
  const phase = getRevisionPhase(daysLeft)
  const isPast = phase === 'past'
  return (
    <>
      <h2 id={titleId} className={styles.title}>
        {texts.examDate.title(day, now)}
      </h2>
      <p className={styles.countdown}>
        {texts.examDate.withPlace(
          isPast ? texts.examDate.pastCountdown : texts.examDate.countdown(daysLeft),
          place,
        )}
      </p>
      <p className={styles.plan}>
        {!isPast && <strong>{texts.examDate.planLabel} </strong>}
        {texts.examDate.plans[phase]}
      </p>
      {!isPast && <p className={styles.note}>{texts.examDate.planNote}</p>}
      {/* La veille : relire les Repères (choix de l'utilisateur du 2026-12-10, M4.1) */}
      {phase === 'eve' && (
        <Link to="/reperes" className={`text-button ${styles.action}`}>
          {texts.examDate.readKeyPoints}
        </Link>
      )}
    </>
  )
}
