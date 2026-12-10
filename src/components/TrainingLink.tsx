// Lien qui ouvre une séance d'entraînement (un thème, une révision ou le test de niveau).
// Une seule séance à la fois : si une autre est en cours, on demande d'abord s'il faut
// l'abandonner ; sinon (ou pour reprendre la même), le lien s'ouvre directement.
// Présenté comme un bouton vert (ButtonLink), sauf si `className` donne un autre style
// (ex. une ligne de l'écran Thèmes).

import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import { clearSavedTraining, loadSavedTraining } from '../lib/savedTraining'
import type { TrainingTopic } from '../lib/trainingTopic'
import { texts } from '../texts'
import { ButtonLink } from './ButtonLink'

type TrainingLinkProps = {
  topic: TrainingTopic
  className?: string // style propre ; sans lui, bouton vert
  children: ReactNode
}

export function TrainingLink({ topic, className, children }: TrainingLinkProps) {
  const to = `/entrainement/${topic}`

  function handleClick(event: MouseEvent) {
    const saved = loadSavedTraining()
    if (!saved || saved.topic === topic) return // rien en cours, ou reprise de la même séance
    const currentTitle = texts.trainingTitle(saved.topic)
    if (window.confirm(texts.currentTraining.replaceConfirm(currentTitle))) {
      clearSavedTraining()
    } else {
      event.preventDefault()
    }
  }

  if (!className) {
    return (
      <ButtonLink to={to} variant="go" onClick={handleClick}>
        {children}
      </ButtonLink>
    )
  }
  return (
    <Link to={to} className={className} onClick={handleClick}>
      {children}
    </Link>
  )
}
