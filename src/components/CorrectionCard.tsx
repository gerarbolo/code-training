// Correction d'une question (F-007) : numéro, thème, juste ou faux, énoncé, image,
// réponses avec leur état, l'explication du cahier (« Pourquoi ? »), sa source (F-024) et « Signaler une erreur » (F-025).

import type { DisplayedQuestion } from '../lib/content'
import type { Letter } from '../types/content'
import { texts } from '../texts'
import { CorrectionOptionList } from './CorrectionOptionList'
import { QuestionNumber } from './QuestionNumber'
import { ReportErrorLink } from './ReportErrorLink'
import { QuestionIllustration } from './QuestionIllustration'
import { SignImage } from './SignImage'
import { SourceLink } from './SourceLink'
import styles from './CorrectionCard.module.css'

type CorrectionCardProps = {
  number: number
  total: number
  displayed: DisplayedQuestion
  selected: Letter[] // ce que l'utilisateur a coché (vide si le temps s'est écoulé)
  isCorrect: boolean
}

export function CorrectionCard({
  number,
  total,
  displayed,
  selected,
  isCorrect,
}: CorrectionCardProps) {
  const { question, options, correctLetters } = displayed
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <QuestionNumber number={number} size="small" />
        <p className={styles.theme}>{texts.themes[question.theme]}</p>
        <p className={isCorrect ? styles.correct : styles.wrong}>
          <span aria-hidden="true">{isCorrect ? '✓' : '✕'} </span>
          {isCorrect ? texts.correction.correct : texts.correction.wrong}
        </p>
      </div>

      <h2 className={styles.statement}>
        <span className="visually-hidden">{texts.exam.questionOf(number, total)} : </span>
        {question.statement}
      </h2>
      {question.image && <SignImage src={question.image} />}
      <QuestionIllustration questionId={question.id} />

      {selected.length === 0 && <p className={styles.noAnswer}>{texts.correction.noAnswer}</p>}
      <CorrectionOptionList options={options} selected={selected} correctLetters={correctLetters} />

      <p className={styles.why}>
        <strong>{texts.correction.why}</strong> {question.explanation}
      </p>
      <SourceLink question={question} />
      <ReportErrorLink question={question} position={texts.exam.questionOf(number, total)} />
    </article>
  )
}
