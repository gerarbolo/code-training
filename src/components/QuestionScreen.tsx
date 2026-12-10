// Écran d'une question pendant l'examen (F-003, F-004, F-005, F-033) :
// barre du haut (abandonner, avancement, chrono), numéro et thème, énoncé, image éventuelle,
// réponses à cocher, puis en bas :
// - « Valider » (20 s par question et sans chrono : pas de retour en arrière) ;
// - « Précédente / Suivante », « Terminer » à la dernière (30 min au total : navigation libre).
// Il affiche seulement : la logique est dans lib/examSession.ts.

import type { DisplayedQuestion } from '../lib/content'
import type { Letter } from '../types/content'
import { texts } from '../texts'
import { AnswerOptionList } from './AnswerOptionList'
import { Button } from './Button'
import { ExamTopBar } from './ExamTopBar'
import { QuestionHeading } from './QuestionHeading'
import { QuestionIllustration } from './QuestionIllustration'
import { SignImage } from './SignImage'
import styles from './QuestionScreen.module.css'

type QuestionScreenProps = {
  displayed: DisplayedQuestion
  number: number // numéro affiché, de 1 à total
  total: number
  secondsLeft: number | null // null : pas de chrono
  selected: Letter[]
  isFreeNavigation: boolean // vrai en mode 30 min : Précédente / Suivante au lieu de Valider
  onToggle: (letter: Letter) => void
  onValidate: () => void
  onPrevious: () => void
  onNext: () => void
  onFinish: () => void
  onQuit: () => void
}

export function QuestionScreen({
  displayed,
  number,
  total,
  secondsLeft,
  selected,
  isFreeNavigation,
  onToggle,
  onValidate,
  onPrevious,
  onNext,
  onFinish,
  onQuit,
}: QuestionScreenProps) {
  const { question, options } = displayed
  const isFirst = number === 1
  const isLast = number === total
  return (
    <section className={styles.screen}>
      <ExamTopBar number={number} total={total} secondsLeft={secondsLeft} onQuit={onQuit} />
      <QuestionHeading number={number} total={total} theme={question.theme} />

      {question.image && <SignImage src={question.image} />}
      <QuestionIllustration questionId={question.id} />
      <p className={styles.statement}>{question.statement}</p>

      <AnswerOptionList options={options} selected={selected} onToggle={onToggle} />

      {/* Boutons en bas de l'écran, à portée du pouce */}
      {isFreeNavigation ? (
        <div className={`${styles.footer} ${styles.navigation}`}>
          <Button variant="secondary" onClick={onPrevious} disabled={isFirst}>
            {texts.exam.previous}
          </Button>
          {isLast ? (
            <Button variant="go" onClick={onFinish}>
              {texts.exam.finish}
            </Button>
          ) : (
            <Button onClick={onNext}>{texts.exam.next}</Button>
          )}
        </div>
      ) : (
        <div className={styles.footer}>
          {/* Inactif tant que rien n'est coché : évite de perdre un point sur un appui par erreur */}
          <Button onClick={onValidate} disabled={selected.length === 0}>
            {texts.exam.validate}
          </Button>
        </div>
      )}
    </section>
  )
}
