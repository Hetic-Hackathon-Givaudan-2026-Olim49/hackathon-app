import type { CSSProperties } from 'react';
import type { Fiche } from '../data/api';
import { BadgeNonCitee } from './Badges';

export function EntreprisesRapprochees({
  fiches,
  onSelect,
}: {
  fiches: Fiche[];
  onSelect: (ficheId: string) => void;
}) {
  return (
    <section className="reveal-section">
      <div className="section-kicker">
        Entreprises rapprochées de l’actualité
      </div>
      <div className="reveal-grid">
        <div className="event-node">
          <span>Signal détecté</span>
          <strong>Actualité</strong>
        </div>
        {fiches.map((fiche, index) => (
          <button
            style={{ '--i': index } as CSSProperties}
            className="brand-node static-node"
            key={fiche.id}
            onClick={() => onSelect(fiche.id)}
          >
            <strong>{fiche.entreprise.nom}</strong>
            {fiche.citee ? (
              <span className="cited">Citée</span>
            ) : (
              <BadgeNonCitee />
            )}
          </button>
        ))}
      </div>
      <p className="reveal-result">
        <strong>{fiches.length} entreprises concernées</strong>, dont{' '}
        {fiches.filter((fiche) => !fiche.citee).length} que l’article ne
        mentionne pas.
      </p>
    </section>
  );
}
