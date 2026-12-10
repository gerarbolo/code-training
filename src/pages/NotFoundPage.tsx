// Page affichée quand l'adresse ne correspond à aucun écran de l'app.

import { ButtonLink } from '../components/ButtonLink'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'

export function NotFoundPage() {
  usePageTitle(texts.notFound.title)
  return (
    <section>
      <h1>{texts.notFound.title}</h1>
      <p>{texts.notFound.text}</p>
      <ButtonLink to="/" variant="secondary">
        {texts.notFound.backHome}
      </ButtonLink>
    </section>
  )
}
