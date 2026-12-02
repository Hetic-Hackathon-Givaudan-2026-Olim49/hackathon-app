import { useCallback, useEffect, useState } from 'react';
import {
  getReport,
  type Ciblage,
  type CodePays,
  type Fiche,
  type Rapport,
} from '../data/api';

export type EtatRapport =
  | { statut: 'chargement' }
  | { statut: 'erreur' }
  | {
      statut: 'pret';
      fiches: Fiche[];
      mode: Rapport['mode'];
      enAttente: number;
    };

/** Charge les fiches du profil courant via le module de données. */
export function useRapport(pays: CodePays, ciblage: Ciblage) {
  const [etat, setEtat] = useState<EtatRapport>({ statut: 'chargement' });
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let annule = false;
    setEtat({ statut: 'chargement' });
    getReport(pays, ciblage)
      .then((rapport) => {
        if (!annule)
          setEtat({
            statut: 'pret',
            fiches: rapport.fiches,
            mode: rapport.mode,
            enAttente: rapport.enAttente,
          });
      })
      .catch(() => {
        if (!annule) setEtat({ statut: 'erreur' });
      });
    return () => {
      annule = true;
    };
  }, [pays, ciblage, essai]);

  const recharger = useCallback(() => setEssai((n) => n + 1), []);

  return { etat, recharger };
}
