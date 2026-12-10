// Plan de l'app : quelle page s'affiche pour quelle adresse.
// Les pages partagent le même cadre (Layout : en-tête et onglets), sauf l'examen et
// l'entraînement et l'examen revu depuis l'historique, affichés en plein écran
// (FullScreenLayout : seulement la zone « contenu principal »).

import { BrowserRouter, Route, Routes } from 'react-router'
import { FullScreenLayout } from './components/FullScreenLayout'
import { Layout } from './components/Layout'
import { AttemptPage } from './pages/AttemptPage'
import { ExamPage } from './pages/ExamPage'
import { GuidePage } from './pages/GuidePage'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { LegalNoticePage } from './pages/LegalNoticePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { SeriesListPage } from './pages/SeriesListPage'
import { SignLexiconPage } from './pages/SignLexiconPage'
import { SettingsPage } from './pages/SettingsPage'
import { SourcesPage } from './pages/SourcesPage'
import { ThemesPage } from './pages/ThemesPage'
import { TrainingPage } from './pages/TrainingPage'

export function App() {
  return (
    // basename : sur GitHub Pages, toutes les adresses de l'app commencent par /code-training/
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/series" element={<SeriesListPage />} />
          <Route path="/themes" element={<ThemesPage />} />
          <Route path="/historique" element={<HistoryPage />} />
          <Route path="/reperes" element={<GuidePage />} />
          <Route path="/panneaux" element={<SignLexiconPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="/reglages" element={<SettingsPage />} />
          <Route path="/mentions-legales" element={<LegalNoticePage />} />
          <Route path="/confidentialite" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<FullScreenLayout />}>
          <Route path="/examen/:examId" element={<ExamPage />} />
          <Route path="/entrainement/:topic" element={<TrainingPage />} />
          <Route path="/historique/:attemptId" element={<AttemptPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
