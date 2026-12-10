// Carte « Test de niveau » sur l'Accueil (F-014) : 40 questions, 4 par thème, puis un
// conseil de départ. Si un test a été commencé puis quitté, elle propose de le reprendre.

import { useState } from 'react'
import { QUESTIONS_PER_THEME, RANDOM_EXAM_SIZE } from '../lib/randomExam'
import { loadSavedTraining } from '../lib/savedTraining'
import { LEVEL_TEST_TOPIC } from '../lib/trainingTopic'
import { texts } from '../texts'
import { InfoPanel } from './InfoPanel'
import { TrainingLink } from './TrainingLink'

export function LevelTestCard() {
  // Test en cours : relu une fois à l'affichage de l'Accueil
  const [saved] = useState(loadSavedTraining)
  const inProgress = saved?.topic === LEVEL_TEST_TOPIC ? saved : null

  return (
    <InfoPanel
      eyebrow={texts.levelTest.eyebrow}
      title={texts.levelTest.title}
      details={
        inProgress
          ? texts.levelTest.inProgress(inProgress.currentIndex + 1, inProgress.answers.length)
          : texts.levelTest.details(RANDOM_EXAM_SIZE, QUESTIONS_PER_THEME)
      }
    >
      {/* La page d'entraînement reprend d'elle-même un test enregistré */}
      <TrainingLink topic={LEVEL_TEST_TOPIC}>
        {inProgress ? texts.levelTest.resume : texts.levelTest.start}
      </TrainingLink>
    </InfoPanel>
  )
}
