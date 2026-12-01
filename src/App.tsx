import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import TanksPage from './pages/TanksPage';
import TankDetailPage from './pages/TankDetailPage';

// Hash routing (#/tanks/3) because the Capacitor WebView serves static files
// and can't fall back to index.html for deep links.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<TanksPage />} />
        <Route path="/tanks/:id" element={<TankDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
