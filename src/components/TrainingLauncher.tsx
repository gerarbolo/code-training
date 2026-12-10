// Prépare et affiche une séance d'entraînement sur un sujet (thème, révision ou test de niveau) :
// - une séance en cours sur ce sujet reprend là où elle s'était arrêtée (F-050) ;
// - une séance en cours sur un autre sujet n'est pas remplacée sans demander (BUG-01 de
//   l'audit n°02) ;
// - sinon, dès que l'historique est lu, les questions sont tirées (lib/trainingDraw.ts)
//   et la séance commence ; s'il n'y a rien à réviser, un message l'explique.
// Utilisé par pages/TrainingPage.tsx, avec une clé par sujet (voir ce fichier).

import { useEffect, useState } from 'react'
import { getAnsweredIds, getMistakeIds, type Attempt } from '../lib/attempt'
import { loadAttempts } from '../lib/history'
import { drawRandomExam } from '../lib/randomExam'
import { clearSavedTraining, loadSavedTraining } from '../lib/savedTraining'
import { getDueReviewIds } from '../lib/spacedReview'
import { drawReview, drawTraining } from '../lib/trainingDraw'
import type { TrainingProgress } from '../lib/trainingSession'
import {
  DUE_REVIEW_TOPIC,
  LEVEL_TEST_TOPIC,
  MISTAKES_TOPIC,
  type TrainingTopic,
} from '../lib/trainingTopic'
import type { SeriesItem } from '../types/content'
import { texts } from '../texts'
import { ExamFrame } from './ExamFrame'
import { ButtonLink } from './ButtonLink'
import { MessageScreen } from './MessageScreen'
import { TrainingConflictScreen } from './TrainingConflictScreen'
import { TrainingSession } from './TrainingSession'
import { getEmptyReviewMessage } from './trainingTopicDisplay'

/** Séance à afficher : ses questions, et l'avancement si elle est reprise. */
type PreparedSession = { items: SeriesItem[]; resumeFrom: TrainingProgress | null; key: number }

/** Séance enregistrée pour ce sujet, prête à reprendre ; null sinon. */
function findSavedSession(topic: TrainingTopic): PreparedSession | null {
  const saved = loadSavedTraining()
  if (!saved || saved.topic !== topic) return null
  return { items: saved.items, resumeFrom: saved, key: saved.startedAt }
}

/** Sujet d'une séance en cours sur un autre sujet que `topic` ; null s'il n'y en a pas. */
function findOtherSavedTopic(topic: TrainingTopic): TrainingTopic | null {
  const saved = loadSavedTraining()
  return saved && saved.topic !== topic ? saved.topic : null
}

/** Questions d'une nouvelle séance, tirées d'après l'historique. */
function drawSession(topic: TrainingTopic, attempts: Attempt[]): SeriesItem[] {
  if (topic === MISTAKES_TOPIC) return drawReview(getMistakeIds(attempts))
  if (topic === DUE_REVIEW_TOPIC) return drawReview(getDueReviewIds(attempts, Date.now()))
  // Test de niveau : 4 questions par thème, comme l'examen aléatoire (F-014)
  if (topic === LEVEL_TEST_TOPIC) return drawRandomExam()
  return drawTraining(topic, getAnsweredIds(attempts)) // thème : jamais vues d'abord
}

/** Nouvelle séance : lecture de l'historique, puis tirage. */
async function prepareNewSession(topic: TrainingTopic): Promise<PreparedSession> {
  const attempts = await loadAttempts()
  return { items: drawSession(topic, attempts), resumeFrom: null, key: Date.now() }
}

type TrainingLauncherProps = { topic: TrainingTopic }

export function TrainingLauncher({ topic }: TrainingLauncherProps) {
  const [session, setSession] = useState(() => findSavedSession(topic))
  // Séance en cours sur un autre sujet : on demande avant de la remplacer
  const [otherSavedTopic, setOtherSavedTopic] = useState(() => findOtherSavedTopic(topic))

  // Pas de séance à reprendre : on en prépare une (lecture de l'historique, puis tirage)
  useEffect(() => {
    if (session || otherSavedTopic) return
    let isCurrent = true // évite de mettre à jour un écran déjà quitté
    prepareNewSession(topic).then((prepared) => {
      if (isCurrent) setSession(prepared)
    })
    return () => {
      isCurrent = false
    }
  }, [session, otherSavedTopic, topic])

  function handleStartAnyway() {
    clearSavedTraining()
    setOtherSavedTopic(null) // la préparation de la nouvelle séance démarre alors
  }

  if (otherSavedTopic) {
    return <TrainingConflictScreen savedTopic={otherSavedTopic} onStartAnyway={handleStartAnyway} />
  }
  if (!session) {
    return (
      <ExamFrame>
        <p role="status">{texts.training.loading}</p>
      </ExamFrame>
    )
  }
  // Révision alors qu'il n'y a rien (ou plus rien) à revoir
  if (session.items.length === 0) {
    // Seule une révision peut être vide (chaque thème a au moins 27 questions)
    const { title, details } = getEmptyReviewMessage(topic)
    return (
      <MessageScreen title={title} details={details}>
        <ButtonLink to="/themes" variant="secondary">
          {texts.training.backToThemes}
        </ButtonLink>
      </MessageScreen>
    )
  }

  return (
    <TrainingSession
      // `key` : une nouvelle séance repart de zéro
      key={session.key}
      topic={topic}
      items={session.items}
      resumeFrom={session.resumeFrom}
      onNewSession={() => setSession(null)}
    />
  )
}
