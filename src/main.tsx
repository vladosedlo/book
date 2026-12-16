import {lazy, StrictMode, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const isSilvester = window.location.pathname.replace(/\/$/, '') === '/silvester';
const Silvester = lazy(() => import('./silvester/Silvester'));

if (isSilvester) {
  document.documentElement.lang = 'de';
  document.title = 'Silvester mit Fips · Deutsch A1–A2';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isSilvester ? <Suspense fallback={null}><Silvester /></Suspense> : <App />}
  </StrictMode>,
);
