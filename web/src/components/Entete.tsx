import { useEffect, useRef, useState } from 'react';
import type { Ciblage } from '../data/api';
import { naviguer } from '../router';
import { useHistorique } from '../storage/historique';
import { BandeauDemo } from './BandeauDemo';

export function Entete({
  pays,
  ciblage,
  onCiblage,
}: {
  pays: string;
  ciblage: Ciblage;
  onCiblage: () => void;
}) {
  const historique = useHistorique();
  const [pulse, setPulse] = useState(false);
  const precedent = useRef(historique.length);
  const filtresActifs =
    ciblage.familles.length + ciblage.types.length + ciblage.divisions.length;

  // Fait « pulser » le compteur quand une opportunité est retenue
  useEffect(() => {
    const augmente = historique.length > precedent.current;
    precedent.current = historique.length;
    if (!augmente) return;

    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 900);
    return () => window.clearTimeout(timer);
  }, [historique.length]);

  return (
    <>
      <BandeauDemo />
      <header className="app-header">
        <button className="wordmark" onClick={() => naviguer('/')}>
          Givaudan Match
        </button>
        <nav className="main-nav" aria-label="Navigation principale">
          <button onClick={() => naviguer('/rapports')}>Mes rapports</button>
          <button
            className={pulse ? 'count-pulse' : ''}
            onClick={() => naviguer('/historique')}
          >
            Historique <span>{historique.length}</span>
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
