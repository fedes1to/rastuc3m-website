import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { SectorTransition } from './components/ui/SectorTransition';
import { FilmGrain } from './components/ui/FilmGrain';
import { LenisController } from './components/ui/LenisController';
import { HomePage } from './pages/HomePage';
import { StoryPage } from './pages/StoryPage';
import { TeamPage } from './pages/TeamPage';
import { SponsorsPage } from './pages/SponsorsPage';

export function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--exhaust)' }}>
          <LenisController />
          <FilmGrain />
          <Navbar />
          <SectorTransition />
          <main style={{ flex: 1, position: 'relative' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/story" element={<StoryPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/sponsors" element={<SponsorsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
