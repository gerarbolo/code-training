// Image d'un panneau (découpée du cahier), posée sur un cadre blanc à contour épais.
// Le cadre reste blanc en mode sombre : les bords blancs ou noirs du panneau restent visibles.

import { toPublicUrl } from '../lib/publicUrl'
import { texts } from '../texts'
import styles from './SignImage.module.css'

type SignImageProps = {
  src: string // ex. "/images/panneaux/Q0002.png"
}

export function SignImage({ src }: SignImageProps) {
  return (
    <div className={styles.frame}>
      {/* Texte alternatif neutre : il ne doit pas révéler la réponse */}
      <img src={toPublicUrl(src)} alt={texts.exam.signAlt} className={styles.image} />
    </div>
  )
}
