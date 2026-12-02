// Décisions du commercial sur les fiches d'un rapport : retenir, écarter, annuler.
// Un écart reste annulable quelques secondes ; le retour n'est envoyé qu'ensuite
// (ou en quittant la page).

import { useEffect, useRef, useState } from 'react';
import { sendFeedback, type Fiche } from '../data/api';
import { retenir } from '../storage/historique';

const DUREE_ANNULATION_MS = 5000;

export function useDecisions() {
  const [ecartees, setEcartees] = useState<string[]>([]);
  const [retenues, setRetenues] = useState<string[]>([]);
  // Fiche écartée dont l'écart peut encore être annulé
  const [annulable, setAnnulable] = useState<string | null>(null);
  const minuteur = useRef<number | null>(null);

  const arreterMinuteur = () => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    minuteur.current = null;
  };

  const confirmerEcart = (ficheId: string) => {
    void sendFeedback(ficheId, 'ecartee');
    setAnnulable(null);
  };

  const ecarter = (ficheId: string) => {
    arreterMinuteur();
    if (annulable) confirmerEcart(annulable);
    setEcartees((ids) => [...ids, ficheId]);
    setAnnulable(ficheId);
    minuteur.current = window.setTimeout(
      () => confirmerEcart(ficheId),
      DUREE_ANNULATION_MS,
    );
  };

  const annuler = () => {
    arreterMinuteur();
    setEcartees((ids) => ids.filter((ficheId) => ficheId !== annulable));
    setAnnulable(null);
  };

  const retenirFiche = (fiche: Fiche) => {
    setRetenues((ids) => [...ids, fiche.id]);
    retenir(fiche);
    void sendFeedback(fiche.id, 'retenue');
  };

  // En quittant la page, l'écart en attente devient définitif
  const enAttente = useRef<string | null>(null);
  enAttente.current = annulable;
  useEffect(
    () => () => {
      if (minuteur.current) window.clearTimeout(minuteur.current);
      if (enAttente.current) void sendFeedback(enAttente.current, 'ecartee');
    },
    [],
  );

  return {
    ecartees,
    retenues,
    annulable,
    estEcartee: (ficheId: string) => ecartees.includes(ficheId),
    estRetenue: (ficheId: string) => retenues.includes(ficheId),
    ecarter,
    annuler,
    retenir: retenirFiche,
  };
}
