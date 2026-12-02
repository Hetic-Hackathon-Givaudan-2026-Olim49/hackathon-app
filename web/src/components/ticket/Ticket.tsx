// Ticket d'opportunité pliable, commun à la page Rapport (scope « report »)
// et à l'Historique (scope « history »).

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  entrepriseId,
  libelleDivision,
  libelleFamille,
  libelleType,
  type Fiche,
} from '../../data/api';
import { formatDateCourte } from '../../format';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import type { Retenue } from '../../storage/historique';
import { idTicket } from '../../tickets';
import { IconeCheck } from '../Icones';
import {
  animerEcarter,
  animerRetenir,
  animerRetour,
  deplier,
  plier,
} from './animations';
import { BlocsTicket, fenetre, segment } from './Blocs';
import { IconeCrayon, notesRecentes, NotesTicket } from './Notes';
import {
  EtiquetteNonCitee,
  EtiquetteTheme,
  Puce,
  PuceConfiance,
} from './Puces';

type Commun = {
  fiche: Fiche;
  initiallyOpen?: boolean;
  /** Change de valeur quand un autre élément demande d'ouvrir ce ticket. */
  demandeOuverture?: number;
};

type PropsRapport = Commun & {
  scope: 'report';
  /** Le ticket revient après « Annuler » : joue l'animation inverse. */
  retour?: boolean;
  /** Arrivée de la carte sur l'onglet Historique. */
  onArrivee: () => void;
  /** Fin des animations : le ticket peut sortir de la liste. */
  onRetenu: () => void;
  onEcarte: () => void;
  onDoublon: () => void;
};

type PropsHistorique = Commun & {
  scope: 'history';
  historique: Retenue;
  onAjouterNote: (texte: string) => void;
};

function Chevron() {
  return (
    <span className="tk-chevron" aria-hidden="true">
      <svg viewBox="0 0 20 20">
        <path d="m5 8 5 5 5-5" />
      </svg>
    </span>
  );
}

export function Ticket(props: PropsRapport | PropsHistorique) {
  const { fiche, initiallyOpen = false, demandeOuverture = 0 } = props;
  const reduit = usePrefersReducedMotion();
  const [ouvert, setOuvert] = useState(initiallyOpen);
  const [retenu, setRetenu] = useState(false);
  const enCours = useRef(false);
  const animerDepli = useRef(false);
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<HTMLElement>(null);
  const corps = useRef<HTMLDivElement>(null);
  const pastille = useRef<HTMLSpanElement>(null);
  const companyId = entrepriseId(fiche);

  // Dépli animé juste après le rendu du corps
  useLayoutEffect(() => {
    if (!ouvert || !animerDepli.current) return;
    animerDepli.current = false;
    if (!reduit && corps.current) void deplier(corps.current);
  }, [ouvert, reduit]);

  const ouvrir = () => {
    animerDepli.current = true;
    setOuvert(true);
  };

  useEffect(() => {
    if (demandeOuverture > 0) {
      animerDepli.current = true;
      setOuvert(true);
    }
  }, [demandeOuverture]);

  const retour = props.scope === 'report' && props.retour;
  useLayoutEffect(() => {
    if (!retour || reduit || !conteneur.current || !carte.current) return;
    return animerRetour(conteneur.current, carte.current);
    // Uniquement à la réinsertion du ticket
  }, []);

  const basculer = async () => {
    if (enCours.current) return;
    if (!ouvert) return ouvrir();
    if (!reduit && corps.current) {
      enCours.current = true;
      await plier(corps.current);
      enCours.current = false;
    }
    setOuvert(false);
  };

  const retenir = async () => {
    if (props.scope !== 'report' || enCours.current) return;
    enCours.current = true;
    setRetenu(true);
    if (reduit || !conteneur.current || !carte.current) {
      props.onArrivee();
      props.onRetenu();
      return;
    }
    await animerRetenir({
      conteneur: conteneur.current,
      carte: carte.current,
      pastille: pastille.current,
      cible: document.querySelector('[data-tab="history"]'),
      onArrivee: props.onArrivee,
    });
    props.onRetenu();
  };

  const ecarter = async () => {
    if (props.scope !== 'report' || enCours.current) return;
    enCours.current = true;
    if (!reduit && conteneur.current && carte.current) {
      await animerEcarter(conteneur.current, carte.current);
    }
    props.onEcarte();
  };

  const boutons = props.scope === 'report' && (
    <div className="tk-actions">
      <button type="button" className="tk-bouton is-ecarter" onClick={ecarter}>
        Écarter
      </button>
      <button type="button" className="tk-bouton is-retenir" onClick={retenir}>
        {retenu ? '✓ Retenue' : 'Retenir'}
      </button>
    </div>
  );

  const derniereNote =
    props.scope === 'history' ? notesRecentes(props.historique.notes)[0] : null;
  const nbNotes = props.scope === 'history' ? props.historique.notes.length : 0;

  return (
    <div
      className="tkw"
      data-ticket-id={companyId}
      id={idTicket(companyId)}
      ref={conteneur}
    >
      <article
        ref={carte}
        className={`tk ${ouvert ? 'is-open' : ''} ${retenu ? 'is-retenu' : ''}`}
      >
        {retenu && (
          <span className="tk-valide" ref={pastille} aria-hidden="true">
            <IconeCheck />
          </span>
        )}
        <button
          type="button"
          className="tk-entete"
          aria-expanded={ouvert}
          onClick={basculer}
        >
          {props.scope === 'report' ? (
            <>
              <span className="tk-ligne1">
                <span className="tk-nom">{fiche.entreprise.nom}</span>
                {!fiche.citee && <EtiquetteNonCitee />}
                <span className="tk-segment" title={segment(fiche, true)}>
                  {segment(fiche)}
                </span>
                <Chevron />
              </span>
              <span className="tk-puces">
                <Puce>{libelleType(fiche.opportunite.type_opportunite)}</Puce>
                <Puce>
                  {libelleDivision(fiche.opportunite.division_givaudan)}
                </Puce>
                <PuceConfiance value={fiche.confiance} />
                <Puce>Fenêtre : {fenetre(fiche)}</Puce>
              </span>
            </>
          ) : (
            <>
              <span className="tk-ligne1">
                <span className="tk-nom">{fiche.entreprise.nom}</span>
                <EtiquetteTheme>{libelleFamille(fiche.famille)}</EtiquetteTheme>
                <Puce>{libelleType(fiche.opportunite.type_opportunite)}</Puce>
                <span className="tk-date">
                  Retenue le {formatDateCourte(props.historique.retainedAt)}
                </span>
                <Chevron />
              </span>
              <span className="tk-note-extrait">
                <IconeCrayon />
                <span className="tk-extrait">
                  {derniereNote ? `« ${derniereNote.texte} »` : ''}
                </span>
                <span className="tk-nb-notes">
                  {nbNotes === 0
                    ? 'Pas encore de note'
                    : `${nbNotes} note${nbNotes > 1 ? 's' : ''}`}
                </span>
              </span>
            </>
          )}
        </button>

        {!ouvert && props.scope === 'report' && (
          <div className="tk-ligne3">
            <p className="tk-resume">{fiche.opportunite.hypothese}</p>
            {boutons}
          </div>
        )}

        {ouvert && (
          <div className="tk-corps" ref={corps}>
            <div className="tk-corps-contenu">
              {props.scope === 'history' && (
                <div className="tk-puces">
                  {!fiche.citee && <EtiquetteNonCitee />}
                  <Puce>{segment(fiche, true)}</Puce>
                  <Puce>
                    {libelleDivision(fiche.opportunite.division_givaudan)}
                  </Puce>
                  <PuceConfiance value={fiche.confiance} />
                </div>
              )}
              <BlocsTicket fiche={fiche} />
              {props.scope === 'report' ? (
                <footer className="tk-pied">
                  <button
                    type="button"
                    className="tk-doublon"
                    onClick={props.onDoublon}
                  >
                    Signaler un doublon
                  </button>
                  {boutons}
                </footer>
              ) : (
                <NotesTicket
                  notes={props.historique.notes}
                  onAjouter={props.onAjouterNote}
                />
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
