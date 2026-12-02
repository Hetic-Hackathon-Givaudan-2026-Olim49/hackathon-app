import type { ReactNode } from 'react';
import type { Confiance } from '../data/api';

const libellesConfiance: Record<Confiance, string> = {
  élevé: 'Élevé',
  moyen: 'Moyen',
  spéculatif: 'Spéculatif',
  inconnu: 'Inconnu',
};

export function Badge({ children }: { children: ReactNode }) {
  return <span className="type-badge">{children}</span>;
}

export function NatureLabel({
  fact,
  confidence,
}: {
  fact?: boolean;
  confidence?: Confiance;
}) {
  return (
    <span className={`nature-label ${fact ? 'fact' : 'hypothesis'}`}>
      {fact ? 'Fait vérifiable' : 'Hypothèse de l’IA'}
      {confidence && <> · {libellesConfiance[confidence]}</>}
    </span>
  );
}
