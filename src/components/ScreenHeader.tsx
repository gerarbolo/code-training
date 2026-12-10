// En-tête des écrans plein écran qui n'ont pas le cadre commun (Layout) : résultat d'un
// examen, bilan d'une séance. La marque « Code Training », et à droite le nom de
// l'examen quand il est donné.

import { texts } from '../texts'
import styles from './ScreenHeader.module.css'

export function ScreenHeader({ title }: { title?: string }) {
  return (
    <header className={styles.header}>
      <span className={styles.brand}>{texts.appName}</span>
      {title && <span>{title}</span>}
    </header>
  )
}
