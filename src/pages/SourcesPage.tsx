// Écran « Sources et limites » (F-024, F-045, M4.3) : l'avertissement (pas une banque
// officielle), les 9 sources officielles du cahier (p. 6), la façon dont les corrections y
// renvoient, la note « Sources et limites » du cahier, mot pour mot, et les crédits des images
// (F-035, M4.5).
// Ouvert depuis Repères et conseils, l'Accueil et les corrections (choix du 2026-12-10).

import { NewTabLink } from '../components/NewTabLink'
import { getOfficialSources, getSignQuestions, getSourcesNote } from '../lib/content'
import { ILLUSTRATED_QUESTION_IDS } from '../lib/illustrations'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './SourcesPage.module.css'

export function SourcesPage() {
  usePageTitle(texts.sources.title)
  return (
    <section>
      <h1>{texts.sources.title}</h1>
      <p className={styles.warning}>
        <span aria-hidden="true">⚠ </span>
        {texts.sources.warning}
      </p>

      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.sources.listTitle}</h2>
      <ul className={styles.list}>
        {getOfficialSources().map((source) => (
          <li key={source.url}>
            <NewTabLink href={source.url}>
              {texts.sources.sourceName(source.organisme, source.titre)}
            </NewTabLink>
          </li>
        ))}
      </ul>
      <p className={styles.note}>{texts.sources.linksExplanation}</p>

      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.sources.noteTitle}</h2>
      <p>{getSourcesNote()}</p>

      <h2 className={`section-title ${styles.sectionTitle}`}>{texts.sources.creditsTitle}</h2>
      <ul className={styles.credits}>
        <li>{texts.sources.creditSigns(getSignQuestions().length)}</li>
        <li>{texts.sources.creditSchemas(ILLUSTRATED_QUESTION_IDS.length)}</li>
      </ul>
    </section>
  )
}
