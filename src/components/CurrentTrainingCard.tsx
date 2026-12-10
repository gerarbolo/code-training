// Carte « Entraînement en cours » (F-050), en haut de l'écran Thèmes : rappelle la séance
// (thème, révision ou test de niveau) et la question atteinte, avec « Reprendre » et
// « Abandonner ». Rien s'il n'y en a pas.

import { useState } from 'react'
import { clearSavedTraining, loadSavedTraining } from '../lib/savedTraining'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'
import { InfoPanel } from './InfoPanel'
// Même lien « Abandonner » que la carte « Examen en cours »
import styles from './CurrentExamCard.module.css'

export function CurrentTrainingCard() {
  const [saved, setSaved] = useState(loadSavedTraining)
  if (!saved) {
    return null
  }

  function handleAbandon() {
    if (window.confirm(texts.currentTraining.abandonConfirm)) {
      clearSavedTraining()
      setSaved(null)
    }
  }

  return (
    <InfoPanel
      eyebrow={texts.currentTraining.eyebrow}
      title={texts.trainingTitle(saved.topic)}
      details={texts.currentTraining.details(saved.currentIndex + 1, saved.answers.length)}
    >
      {/* La page d'entraînement reprend d'elle-même la séance enregistrée */}
      <ButtonLink to={`/entrainement/${saved.topic}`} variant="go">
        {texts.currentTraining.resume}
      </ButtonLink>
      <button type="button" className={`text-button ${styles.abandon}`} onClick={handleAbandon}>
        {texts.currentTraining.abandon}
      </button>
    </InfoPanel>
  )
}
