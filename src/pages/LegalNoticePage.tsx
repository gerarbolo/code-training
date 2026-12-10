// Écran « Mentions légales » (F-044, M6.2) : éditeur, hébergeur, contenu de l'app et limites.
// Ouvert depuis Réglages (choix de l'utilisateur du 2026-12-10). Textes dans src/texts.ts (legal).

import { LegalSections } from '../components/LegalSections'
import { CONTACT_EMAIL } from '../lib/contact'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'

export function LegalNoticePage() {
  usePageTitle(texts.legal.noticeTitle)
  return (
    <section>
      <h1>{texts.legal.noticeTitle}</h1>
      <LegalSections sections={texts.legal.noticeSections} contactEmail={CONTACT_EMAIL} />
    </section>
  )
}
