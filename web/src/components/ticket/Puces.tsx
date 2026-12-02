// Puces et étiquettes des tickets d'opportunité.

import type { ReactNode } from 'react';
import type { Confiance } from '../../data/api';

const niveaux: Record<Confiance, { libelle: string; barres: number }> = {
  élevé: { libelle: 'Élevé', barres: 3 },
  moyen: { libelle: 'Moyen', barres: 2 },
  spéculatif: { libelle: 'Spéculatif', barres: 1 },
  inconnu: { libelle: 'Inconnu', barres: 0 },
};

export function Puce({
  children,
  blanche = false,
}: {
  children: ReactNode;
  /** Fond blanc, pour une puce posée sur un bloc coloré. */
  blanche?: boolean;
}) {
  return (
    <span className={`pt ${blanche ? 'is-blanche' : ''}`}>{children}</span>
  );
}

export function EtiquetteNonCitee() {
  return <span className="tk-etiquette is-non-citee">Non citée</span>;
}

export function EtiquetteBasePublique() {
  return <span className="tk-etiquette is-base">Base publique</span>;
}

export function EtiquetteTheme({ children }: { children: ReactNode }) {
  return <span className="tk-etiquette is-theme">{children}</span>;
}

export function PuceConfiance({ value }: { value: Confiance }) {
  const { libelle, barres } = niveaux[value];
  return (
    <span className={`pt pt-confiance is-${value}`}>
      <span className="pt-barres" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} className={i < barres ? 'on' : ''} />
        ))}
      </span>
      Confiance · {libelle}
    </span>
  );
}
