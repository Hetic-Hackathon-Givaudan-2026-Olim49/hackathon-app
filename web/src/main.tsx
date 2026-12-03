import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import './styles/orbite.css';
import './styles/tickets.css';

// En ligne, l'hébergeur renvoie /legacy (sans slash final) vers cette application :
// la redirection de vite.config.ts n'existe qu'en dev et en preview.
const { pathname, search, hash } = window.location;
if (pathname === '/legacy') {
  window.location.replace(`/legacy/${search}${hash}`);
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
