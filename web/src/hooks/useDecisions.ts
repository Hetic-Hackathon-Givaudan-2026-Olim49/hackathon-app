// Décisions du commercial sur les fiches d'un rapport : retenir, écarter, annuler.
// Un écart reste annulable quelques secondes ; le retour n'est envoyé qu'ensuite
// (ou en quittant la page).

import { useEffect, useRef, useState } from 'react';
import { sendFeedback, type Decision, type Fiche } from '../data/api';
import { retenir } from '../storage/historique';

const DUREE_ANNULATION_MS = 5000;
const MESSAGE_DEMO = 'Avis non enregistré en démonstration';

export function useDecisions({
  onMessage,
}: {
  /** Message à afficher en bas d'écran (ex. échec d'enregistrement). */
  onMessage: (texte: string) => void;
}) {
  const [ecartees, setEcartees] = useState<string[]>([]);
  const [retenues, setRetenues] = useState<string[]>([]);
  // Fiche écartée dont l'écart peut encore être annulé
  const [annulable, setAnnulable] = useState<string | null>(null);
  // Dernière fiche réinsérée par « Annuler » (animation inverse)
  const [restauree, setRestauree] = useState<string | null>(null);
  const minuteur = useRef<number | null>(null);
  const messageActuel = useRef(onMessage);
  messageActuel.current = onMessage;

  // Mode démonstration : l'animation reste, l'échec est simplement signalé
  const envoyer = (ficheId: string, decision: Decision) => {
    sendFeedback(ficheId, decision).catch(() =>
      messageActuel.current(MESSAGE_DEMO),
    );
  };

  const arreterMinuteur = () => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    minuteur.current = null;
  };

  const confirmerEcart = (ficheId: string) => {
    envoyer(ficheId, 'ecartee');
    setAnnulable(null);
  };

  const ecarter = (ficheId: string) => {
    arreterMinuteur();
    // Seul le dernier écart reste annulable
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
    setRestauree(annulable);
    setAnnulable(null);
  };

  /** À l'arrivée sur l'onglet Historique : le compteur passe à +1. */
  const enregistrerRetenue = (fiche: Fiche) => {
    retenir(fiche);
    envoyer(fiche.id, 'retenue');
  };

  /** Fin de l'animation : le ticket sort de la liste du rapport. */
  const marquerRetenue = (ficheId: string) =>
    setRetenues((ids) => [...ids, ficheId]);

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
    restauree,
    estEcartee: (ficheId: string) => ecartees.includes(ficheId),
    estRetenue: (ficheId: string) => retenues.includes(ficheId),
    ecarter,
    annuler,
    enregistrerRetenue,
    marquerRetenue,
  };
}
