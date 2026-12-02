import { useEffect, useRef } from 'react';
import type { Ciblage } from '../data/api';
import { naviguer } from '../router';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { useHistorique } from '../storage/historique';
import { pulser } from './ticket/animations';
import { BandeauDemo } from './BandeauDemo';

export function Entete({
  pays,
  demo,
  ciblage,
  onCiblage,
}: {
  pays: string;
  /** Données de démonstration (jeu fictif, ou API Data hors mode live). */
  demo: boolean;
  ciblage: Ciblage;
  onCiblage: () => void;
}) {
  const historique = useHistorique();
  const reduit = usePrefersReducedMotion();
  const compteur = useRef<HTMLSpanElement>(null);
  const precedent = useRef(historique.length);
  const filtresActifs =
    ciblage.familles.length + ciblage.types.length + ciblage.divisions.length;

  // Fait « pulser » le compteur quand une opportunité est retenue
  useEffect(() => {
    const augmente = historique.length > precedent.current;
    precedent.current = historique.length;
    if (augmente && !reduit && compteur.current) pulser(compteur.current);
  }, [historique.length, reduit]);

  return (
    <>
      {demo && <BandeauDemo />}
      <header className="app-header">
        <button className="wordmark" onClick={() => naviguer('/')}>
          Givaudan Match
        </button>
        <nav className="main-nav" aria-label="Navigation principale">
          <button onClick={() => naviguer('/rapports')}>Mes rapports</button>
          <button data-tab="history" onClick={() => naviguer('/historique')}>
            Historique{' '}
            <span data-count="history" ref={compteur}>
              {historique.length}
            </span>
          </button>
        </nav>
        <div className="profile-zone">
          <button className="targeting-trigger" onClick={onCiblage}>
            Mon ciblage {filtresActifs > 0 && <span>{filtresActifs}</span>}
          </button>
          <span className="country">{pays}</span>
          <button
            className="avatar"
            onClick={() => naviguer('/')}
            aria-label="Modifier le profil"
          >
            LM
          </button>
        </div>
      </header>
    </>
  );
}
