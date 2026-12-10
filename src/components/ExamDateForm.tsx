// Formulaire de la date d'examen (F-020) : date (à partir d'aujourd'hui) et lieu facultatif.
// Une date manquante ou passée est signalée par une phrase, sans fermer le formulaire.

import { useId, useState, type FormEvent } from 'react'
import { PLACE_MAX_LENGTH, getDateError, type ExamDate } from '../lib/examDate'
import { useFocusOnChange } from '../lib/useFocusOnChange'
import { texts } from '../texts'
import { Button } from './Button'
import styles from './ExamDateForm.module.css'

type ExamDateFormProps = {
  initial: ExamDate | null // date déjà enregistrée, pour la modifier
  today: string // « AAAA-MM-JJ » : date la plus proche acceptée
  onSave: (examDate: ExamDate) => void
  onCancel: () => void
  onClear?: () => void // absent quand aucune date n'est enregistrée
}

export function ExamDateForm({ initial, today, onSave, onCancel, onClear }: ExamDateFormProps) {
  const [date, setDate] = useState(initial?.date ?? '')
  const [place, setPlace] = useState(initial?.place ?? '')
  const [error, setError] = useState<string | null>(null)
  // À l'ouverture, le lecteur d'écran annonce le titre du formulaire
  const titleRef = useFocusOnChange()
  const ids = { title: useId(), date: useId(), error: useId(), place: useId(), hint: useId() }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const dateError = getDateError(date, today)
    if (dateError) {
      setError(texts.examDate.errors[dateError])
      return
    }
    onSave({ date, place })
  }

  return (
    <section className={styles.card} aria-labelledby={ids.title}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 id={ids.title} ref={titleRef} tabIndex={-1} className={styles.title}>
          {texts.examDate.formTitle}
        </h2>
        <label htmlFor={ids.date} className={styles.label}>
          {texts.examDate.dateLabel}
        </label>
        <input
          id={ids.date}
          type="date"
          className={styles.input}
          min={today}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.error : undefined}
        />
        {error && (
          <p id={ids.error} className={styles.error} role="alert">
            {error}
          </p>
        )}
        <label htmlFor={ids.place} className={styles.label}>
          {texts.examDate.placeLabel}
        </label>
        <input
          id={ids.place}
          type="text"
          className={styles.input}
          maxLength={PLACE_MAX_LENGTH}
          autoComplete="off"
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          aria-describedby={ids.hint}
        />
        <p id={ids.hint} className={styles.hint}>
          {texts.examDate.placeHint}
        </p>
        <div className={styles.actions}>
          <Button type="submit">{texts.examDate.save}</Button>
          <Button variant="secondary" onClick={onCancel}>
            {texts.examDate.cancel}
          </Button>
        </div>
        {onClear && (
          <button type="button" className={`text-button ${styles.clear}`} onClick={onClear}>
            {texts.examDate.clear}
          </button>
        )}
      </form>
    </section>
  )
}
