// Page d'une séance d'entraînement : sur un thème (adresse /entrainement/secours, F-011),
// révision des erreurs (/entrainement/erreurs, F-012) ou des questions à revoir aujourd'hui
// (/entrainement/a-revoir, F-013), ou test de niveau (/entrainement/test-niveau, F-014).
// Un sujet inconnu affiche un message ; sinon TrainingLauncher prépare la séance.

import { useParams } from 'react-router'
import { ButtonLink } from '../components/ButtonLink'
import { MessageScreen } from '../components/MessageScreen'
import { TrainingLauncher } from '../components/TrainingLauncher'
import { toTrainingTopic } from '../lib/trainingTopic'
import { usePageTitle } from '../lib/usePageTitle'
import { texts } from '../texts'

export function TrainingPage() {
  const params = useParams()
  const topic = toTrainingTopic(params.topic)
  usePageTitle(topic ? texts.trainingTitle(topic) : texts.training.unknownTheme)

  if (!topic) {
    return (
      <MessageScreen title={texts.training.unknownTheme}>
        <ButtonLink to="/themes" variant="secondary">
          {texts.training.backToThemes}
        </ButtonLink>
      </MessageScreen>
    )
  }
  // Clé = sujet : passer d'une séance à une autre (ex. bouton « M'entraîner sur ce thème » du
  // test de niveau) recrée la séance à neuf. Sans elle, React garde l'écran et la séance
  // précédente se retrouve enregistrée sous le nouveau sujet (bug K-007).
  return <TrainingLauncher key={topic} topic={topic} />
}
