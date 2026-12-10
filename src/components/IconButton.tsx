// Bouton carré avec une simple icône (✕ pour quitter, ← pour revenir).
// L'icône est cachée aux lecteurs d'écran ; c'est `label` qui est annoncé.

import styles from './IconButton.module.css'

type IconButtonProps = {
  icon: string // caractère affiché, ex. « ✕ »
  label: string // ce que fait le bouton, lu par les lecteurs d'écran
  onClick: () => void
}

export function IconButton({ icon, label, onClick }: IconButtonProps) {
  return (
    <button type="button" className={styles.button} onClick={onClick} aria-label={label}>
      <span aria-hidden="true">{icon}</span>
    </button>
  )
}
