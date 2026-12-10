// Carte « Examen en cours » (F-009), en haut de l'Accueil et de la liste des séries :
// rappelle l'examen (série ou aléatoire), la question atteinte et le chrono, avec
// « Reprendre » et « Abandonner ». N'affiche rien s'il n'y a pas d'examen en cours.

import { useState } from 'react'
import { clearSavedExam, loadCurrentExam } from '../lib/savedExam'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'
import { InfoPanel } from './InfoPanel'
import styles from './CurrentExamCard.module.css'

export function CurrentExamCard() {
  const [current, setCurrent] = useState(loadCurrentExam)
  if (!current) {
    return null
  }

  const { saved, subject } = current
  const timerLabel = texts.examStart.timerModes[saved.timerMode].label

  function handleAbandon() {
    if (window.confirm(texts.currentExam.abandonConfirm)) {
      clearSavedExam()
      setCurrent(null)
    }
  }

  return (
    <InfoPanel
      eyebrow={texts.currentExam.eyebrow}
      title={texts.examTitle(subject.seriesNo)}
      details={texts.currentExam.details(saved.currentIndex + 1, saved.answers.length, timerLabel)}
    >
      {/* La page d'examen reprend d'elle-même l'examen enregistré pour cette adresse */}
      <ButtonLink to={`/examen/${subject.id}`} variant="go">
        {texts.currentExam.resume}
      </ButtonLink>
      <button type="button" className={`text-button ${styles.abandon}`} onClick={handleAbandon}>
        {texts.currentExam.abandon}
      </button>
    </InfoPanel>
  )
}
