// Date de l'examen sur l'Accueil (F-020, M3.4) : affiche la plaque jaune (date, compte à
// rebours, rythme conseillé) ou le formulaire pour la saisir. La date reste sur l'appareil.

import { useEffect, useRef, useState } from 'react'
import {
  cleanExamDate,
  clearExamDate,
  formatDay,
  loadExamDate,
  saveExamDate,
  type ExamDate,
} from '../lib/examDate'
import { ExamDateForm } from './ExamDateForm'
import { ExamDatePlate } from './ExamDatePlate'

export function ExamDateCard() {
  // Heure lue une fois, à l'ouverture de l'Accueil
  const [openedAt] = useState(Date.now)
  const [examDate, setExamDate] = useState(loadExamDate)
  const [isEditing, setIsEditing] = useState(false)
  // Après le formulaire, le focus revient sur le bouton de la plaque (clavier, lecteur d'écran)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const shouldRestoreFocus = useRef(false)
  useEffect(() => {
    if (!isEditing && shouldRestoreFocus.current) {
      editButtonRef.current?.focus()
      shouldRestoreFocus.current = false
    }
  }, [isEditing])

  function closeForm() {
    shouldRestoreFocus.current = true
    setIsEditing(false)
  }

  function handleSave(newExamDate: ExamDate) {
    // On montre la date saisie sans la relire : si le navigateur refuse d'enregistrer, elle
    // reste affichée pendant la visite (audit n°03, BUG-02)
    const cleaned = cleanExamDate(newExamDate)
    saveExamDate(cleaned)
    setExamDate(cleaned)
    closeForm()
  }

  function handleClear() {
    clearExamDate()
    setExamDate(null)
    closeForm()
  }

  if (isEditing) {
    return (
      <ExamDateForm
        initial={examDate}
        today={formatDay(openedAt)}
        onSave={handleSave}
        onCancel={closeForm}
        onClear={examDate ? handleClear : undefined}
      />
    )
  }
  return (
    <ExamDatePlate
      examDate={examDate}
      now={openedAt}
      onEdit={() => setIsEditing(true)}
      editButtonRef={editButtonRef}
    />
  )
}
