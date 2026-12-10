// Écran d'une question d'entraînement (F-011, prototype Entrainement.html) : barre du haut
// (pause, segments, 7/20), thème et score, énoncé, image, réponses, puis
// - avant « Vérifier » : réponses à cocher ;
// - après : réponses corrigées (juste, faux, oubliée), encadré « À retenir » et « Question suivante ».
// Il affiche seulement : la logique est dans lib/trainingSession.ts.

import type { DisplayedQuestion } from '../lib/content'
import type { Letter } from '../types/content'
import { texts } from '../texts'
import { AnswerOptionList } from './AnswerOptionList'
import { Button } from './Button'
import { CorrectionOptionList } from './CorrectionOptionList'
import { RememberPanel } from './RememberPanel'
import { QuestionIllustration } from './QuestionIllustration'
import { SignImage } from './SignImage'
import { TrainingHeading, type TrainingIdentity } from './TrainingHeading'
import { TrainingTopBar } from './TrainingTopBar'
// Même mise en page que la question d'examen
import styles from './QuestionScreen.module.css'

type TrainingQuestionScreenProps = {
  displayed: DisplayedQuestion
  number: number // question affichée, de 1 à total
  total: number
  identity: TrainingIdentity // sujet de la séance (thème, révision, test), en tête de la question
  selected: Letter[]
  isChecked: boolean // vrai après « Vérifier » : la correction est affichée
  results: (boolean | null)[] // juste / faux / pas encore corrigée, pour chaque question
  onToggle: (letter: Letter) => void
  onCheck: () => void
  onNext: () => void
  onPause: () => void
}

export function TrainingQuestionScreen({
  displayed,
  number,
  total,
  identity,
  selected,
  isChecked,
  results,
  onToggle,
  onCheck,
  onNext,
  onPause,
}: TrainingQuestionScreenProps) {
  const { question, options, correctLetters } = displayed
  const corrected = results.filter((result) => result !== null)
  const correctCount = corrected.filter((result) => result === true).length
  const isLast = number === total

  return (
    <section className={styles.screen}>
      <TrainingTopBar number={number} total={total} results={results} onPause={onPause} />
      <TrainingHeading
        number={number}
        total={total}
        identity={identity}
        correctCount={correctCount}
        answeredCount={corrected.length}
      />

      {question.image && <SignImage src={question.image} />}
      <QuestionIllustration questionId={question.id} />
      <p className={styles.statement}>{question.statement}</p>

      {isChecked ? (
        <>
          <CorrectionOptionList
            options={options}
            selected={selected}
            correctLetters={correctLetters}
          />
          <RememberPanel
            isCorrect={results[number - 1] === true}
            question={question}
            position={texts.exam.questionOf(number, total)}
          />
        </>
      ) : (
        <AnswerOptionList options={options} selected={selected} onToggle={onToggle} />
      )}

      {/* Bouton en bas de l'écran, à portée du pouce */}
      <div className={styles.footer}>
        {isChecked ? (
          <Button onClick={onNext}>
            {isLast ? texts.training.seeResult : texts.training.next}
          </Button>
        ) : (
          // Inactif tant que rien n'est coché, comme « Valider » à l'examen
          <Button onClick={onCheck} disabled={selected.length === 0}>
            {texts.training.check}
          </Button>
        )}
      </div>
    </section>
  )
}
