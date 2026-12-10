// Corps d'un texte légal (Mentions légales, Confidentialité, F-044, M6.2) : la date de mise à jour,
// puis des parties avec un titre, des paragraphes et des listes, et au besoin un lien ; puis la partie « Contact » si une
// adresse est configurée (src/lib/contact.ts).

import { Link } from 'react-router'
import { texts } from '../texts'
import styles from './LegalSections.module.css'
import { NewTabLink } from './NewTabLink'

// Une partie : chaque élément de `content` est un paragraphe (texte) ou une liste à puces
// (tableau de textes). Le lien mène à un site extérieur (https://…) ou à un écran de l'app (/…).
export type LegalSection = {
  title: string
  content: (string | string[])[]
  link?: { label: string; href: string }
}

type LegalSectionsProps = {
  sections: LegalSection[]
  contactEmail: string | null
}

/** Lien d'une partie : nouvel onglet pour un site extérieur, même onglet pour un écran de l'app. */
function SectionLink({ label, href }: { label: string; href: string }) {
  if (href.startsWith('https://')) {
    return <NewTabLink href={href}>{label}</NewTabLink>
  }
  return <Link to={href}>{label}</Link>
}

export function LegalSections({ sections, contactEmail }: LegalSectionsProps) {
  return (
    <>
      <p className={styles.updated}>{texts.legal.updated}</p>
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className={`section-title ${styles.title}`}>{section.title}</h2>
          {section.content.map((block) =>
            typeof block === 'string' ? (
              <p key={block} className={styles.paragraph}>
                {block}
              </p>
            ) : (
              <ul key={block.join()} className={styles.list}>
                {block.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ),
          )}
          {section.link && (
            <p className={styles.paragraph}>
              <SectionLink label={section.link.label} href={section.link.href} />
            </p>
          )}
        </section>
      ))}
      {contactEmail !== null && (
        <section>
          <h2 className={`section-title ${styles.title}`}>{texts.legal.contactTitle}</h2>
          <p className={styles.paragraph}>
            {texts.legal.contactText} <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </p>
        </section>
      )}
    </>
  )
}
