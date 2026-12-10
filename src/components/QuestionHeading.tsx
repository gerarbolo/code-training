// Titre d'une question : numéro dans un rond rouge, « Question sur 40 » et thème.
// Un titre caché « Question 3 sur 40 » reçoit le focus à chaque nouvelle question,
// pour qu'un lecteur d'écran l'annonce puis lise l'énoncé.

import { useFocusOnChange } from '../lib/useFocusOnChange'
import type { ThemeId } from '../types/content'
import { texts } from '../texts'
import { QuestionNumber } from './QuestionNumber'
import styles from './QuestionHeading.module.css'

type QuestionHeadingProps = {
  number: number
  total: number
  theme: ThemeId
}

export function QuestionHeading({ number, total, theme }: QuestionHeadingProps) {
  const headingRef = useFocusOnChange(number)
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="visually-hidden">
        {texts.exam.questionOf(number, total)}
      </h1>
      {/* Version visible, ignorée par les lecteurs d'écran (déjà annoncée par le titre caché) */}
      <div className={styles.identity} aria-hidden="true">
        <QuestionNumber number={number} />
        <div>
          <p className={styles.kicker}>{texts.exam.questionOfShort(total)}</p>
          <p className={styles.theme}>{texts.themes[theme]}</p>
        </div>
      </div>
    </>
  )
}
