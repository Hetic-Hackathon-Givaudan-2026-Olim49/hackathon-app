// Routeur minimal basé sur l'History API (pas de dépendance).
// /legacy n'est pas géré ici : c'est une page HTML séparée (legacy/index.html).

import { useSyncExternalStore } from 'react';

export type Route =
  | { page: 'accueil' }
  | { page: 'rapports' }
  | { page: 'rapport'; id: string }
  | { page: 'historique' }
  | { page: 'introuvable' };

const EVENEMENT = 'navigation';

function abonner(abonne: () => void) {
  window.addEventListener('popstate', abonne);
  window.addEventListener(EVENEMENT, abonne);
  return () => {
    window.removeEventListener('popstate', abonne);
    window.removeEventListener(EVENEMENT, abonne);
  };
}

function chemin() {
  return window.location.pathname;
}

export function lireRoute(path: string): Route {
  const nettoye = path.replace(/\/+$/, '') || '/';
  if (nettoye === '/') return { page: 'accueil' };
  if (nettoye === '/rapports') return { page: 'rapports' };
  if (nettoye === '/historique') return { page: 'historique' };

  const rapport = /^\/rapports\/([^/]+)$/.exec(nettoye);
  if (rapport) return { page: 'rapport', id: decodeURIComponent(rapport[1]) };

  return { page: 'introuvable' };
}

export function useRoute(): Route {
  return lireRoute(useSyncExternalStore(abonner, chemin));
}

export function naviguer(path: string) {
  if (path === window.location.pathname) return;
  window.history.pushState(null, '', path);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  window.dispatchEvent(new Event(EVENEMENT));
}
