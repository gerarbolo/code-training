// Écran « Lexique des panneaux » (F-023, M4.2) : les 30 panneaux du cahier rangés par famille
// officielle, avec une recherche par mot-clé. Ouvert depuis l'écran « Repères et conseils »
// (choix de l'utilisateur du 2026-12-10).

import { useId, useState } from 'react'
import { Link } from 'react-router'
import { SignCard } from '../components/SignCard'
import { filterSigns, getSignEntries, groupSignsByFamily } from '../lib/signLexicon'
import type { SignFamily } from '../lib/signLexicon'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'
import styles from './SignLexiconPage.module.css'

// Le contenu ne change pas pendant la visite : on prépare la liste une seule fois.
const allSigns = getSignEntries()

const familyName = (family: SignFamily) => texts.signs.families[family]

export function SignLexiconPage() {
  usePageTitle(texts.signs.title)
  const [query, setQuery] = useState('')
  const ids = { search: useId(), hint: useId() }

  const foundSigns = filterSigns(allSigns, query, familyName)
  const groups = groupSignsByFamily(foundSigns)

  return (
    <section>
      <Link to="/reperes" className={`text-button ${styles.back}`}>
        {texts.signs.backToGuide}
      </Link>
      <h1>{texts.signs.title}</h1>
      <p>{texts.signs.intro(allSigns.length)}</p>
      <p className={styles.note}>{texts.signs.familiesSource}</p>

      <label htmlFor={ids.search} className={styles.label}>
        {texts.signs.searchLabel}
      </label>
      <p id={ids.hint} className={styles.note}>
        {texts.signs.searchHint}
      </p>
      <input
        id={ids.search}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-describedby={ids.hint}
        className={`text-input ${styles.input}`}
      />
      {/* Annoncé par les lecteurs d'écran à chaque frappe : combien de panneaux restent */}
      <p className={styles.count} aria-live="polite">
        {foundSigns.length > 0
          ? texts.signs.resultCount(foundSigns.length)
          : texts.signs.noResult(query.trim())}
      </p>

      {groups.map((group) => (
        <section key={group.family}>
          <h2 className={`section-title ${styles.familyTitle}`}>{familyName(group.family)}</h2>
          <ul className={styles.list}>
            {group.signs.map((sign) => (
              <li key={sign.questionId}>
                <SignCard sign={sign} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
