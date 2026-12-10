// Fenêtre de pause d'une séance d'entraînement (F-050), d'après Pause.html du prototype :
// panneau en bas de l'écran, avec Reprendre, Recommencer depuis le début et Quitter.
// Élément <dialog> du navigateur : le clavier reste dans la fenêtre et Échap la ferme (= Reprendre).
// Jamais en examen : il n'y a pas de pause à l'épreuve officielle.

import { useEffect, useRef, useState } from 'react'
import { texts } from '../texts'
import { Button } from './Button'
import styles from './PauseSheet.module.css'

type PauseSheetProps = {
  number: number // question en cours, de 1 à total
  total: number
  onResume: () => void
  onRestart: () => void
  onQuit: () => void // la séance reste enregistrée et pourra être reprise
  message?: string // où la reprendre (écran Thèmes par défaut)
}

export function PauseSheet({
  number,
  total,
  onResume,
  onRestart,
  onQuit,
  message = texts.pause.message,
}: PauseSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Élément qui avait le focus à l'ouverture (le bouton ⏸), lu une seule fois
  const [opener] = useState(() => document.activeElement)

  // Ouverture en « modale » à l'affichage : le reste de l'écran devient inaccessible.
  // À la fermeture, la fenêtre est retirée de la page sans close() : le navigateur ne rend
  // alors pas le focus. On le rend nous-mêmes au bouton ⏸, sinon le clavier et le lecteur
  // d'écran repartent du haut de la page (M5.3, KNOWLEDGES K-015).
  useEffect(() => {
    dialogRef.current?.showModal()
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus()
      }
    }
  }, [opener])

  return (
    <dialog
      ref={dialogRef}
      className={styles.sheet}
      aria-labelledby="pause-title"
      onCancel={(event) => {
        // Échap : on reprend la séance (le composant parent ferme la fenêtre)
        event.preventDefault()
        onResume()
      }}
    >
      <div className={styles.panel}>
        <div className={styles.inner}>
          <span className={styles.icon} aria-hidden="true">
            ⏸
          </span>
          <div>
            <h2 id="pause-title" className={styles.title}>
              {texts.pause.title}
            </h2>
            <p className={styles.position}>{texts.pause.position(number, total)}</p>
          </div>
        </div>
      </div>
      <p className={styles.message}>{message}</p>
      <Button variant="go" onClick={onResume}>
        {texts.pause.resume}
      </Button>
      <Button variant="secondary" onClick={onRestart}>
        {texts.pause.restart}
      </Button>
      <button type="button" className={`text-button ${styles.quit}`} onClick={onQuit}>
        {texts.pause.quit}
      </button>
    </dialog>
  )
}
