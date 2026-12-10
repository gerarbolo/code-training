// Écran « Repères et conseils » (F-021, F-022, M4.1) : les 6 fiches « Repères essentiels »
// (cahier p. 3) puis les 5 conseils du mode d'emploi (cahier p. 2), mot pour mot (choix de
// l'utilisateur du 2026-12-10). Ouvert depuis l'Accueil, le bilan d'un examen et la plaque de
// date d'examen la veille. Des liens mènent au lexique des panneaux (M4.2) et aux sources (M4.3).
// `npm run check` compare ces textes au PDF.

import { ButtonLink } from '../components/ButtonLink'
import { GuideCard } from '../components/GuideCard'
import { getKeyPoints, getStudyTips } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './GuidePage.module.css'

export function GuidePage() {
  usePageTitle(texts.guide.title)
  return (
    <section>
      <h1>{texts.guide.title}</h1>
      <p>{texts.guide.intro}</p>
      <div className={styles.links}>
        <ButtonLink to="/panneaux" variant="secondary">
          {texts.guide.openSigns}
        </ButtonLink>
        <ButtonLink to="/sources" variant="secondary">
          {texts.sources.open}
        </ButtonLink>
      </div>

      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.guide.keyPointsTitle}</h2>
      <p className={styles.note}>{texts.guide.keyPointsIntro}</p>
      <ul className={styles.list}>
        {getKeyPoints().map((keyPoint) => (
          <li key={keyPoint.titre}>
            <GuideCard title={keyPoint.titre} text={keyPoint.texte} />
          </li>
        ))}
      </ul>

      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.guide.tipsTitle}</h2>
      <p className={styles.note}>{texts.guide.tipsNote}</p>
      <ul className={styles.list}>
        {getStudyTips().map((tip, index) => (
          <li key={tip.titre}>
            <GuideCard title={texts.guide.tipTitle(index + 1, tip.titre)} text={tip.texte} />
          </li>
        ))}
      </ul>
    </section>
  )
}
