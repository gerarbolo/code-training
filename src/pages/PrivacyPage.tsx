// Écran « Confidentialité » (F-044, M6.2) : ce que l'app garde sur l'appareil, comment
// l'effacer, l'hébergeur et le signalement d'erreur.
// Ouvert depuis Réglages (choix de l'utilisateur du 2026-12-10). Textes dans src/texts.ts (legal).

import { LegalSections } from '../components/LegalSections'
import { CONTACT_EMAIL } from '../lib/contact'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'

export function PrivacyPage() {
  usePageTitle(texts.legal.privacyTitle)
  return (
    <section>
      <h1>{texts.legal.privacyTitle}</h1>
      <LegalSections sections={texts.legal.privacySections} contactEmail={CONTACT_EMAIL} />
    </section>
  )
}
