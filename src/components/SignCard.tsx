// Un panneau du lexique (F-023) : son dessin, son nom et l'explication du cahier.
// Ici, le nom est écrit à côté du dessin : l'image est donc décorative (texte alternatif vide),
// pour que le lecteur d'écran ne lise pas deux fois la même chose.

import { toPublicUrl } from '../lib/publicUrl'
import type { SignEntry } from '../lib/signLexicon'
import styles from './SignCard.module.css'

type SignCardProps = {
  sign: SignEntry
}

export function SignCard({ sign }: SignCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.frame}>
        <img src={toPublicUrl(sign.image)} alt="" className={styles.image} />
      </div>
      <div>
        <h3 className={styles.name}>{sign.name}</h3>
        <p className={styles.explanation}>{sign.explanation}</p>
      </div>
    </article>
  )
}
