import { useSyncExternalStore } from 'react';

/** Suit une media query CSS (ex. « (prefers-reduced-motion: reduce) »). */
export function useMediaQuery(requete: string): boolean {
  return useSyncExternalStore(
    (abonne) => {
      const liste = window.matchMedia(requete);
      liste.addEventListener('change', abonne);
      return () => liste.removeEventListener('change', abonne);
    },
    () => window.matchMedia(requete).matches,
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
