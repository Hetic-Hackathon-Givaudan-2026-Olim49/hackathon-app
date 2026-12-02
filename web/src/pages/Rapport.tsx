import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge, NatureLabel } from '../components/Badges';
import { EntreprisesRapprochees } from '../components/EntreprisesRapprochees';
import { Chevron, IconeCheck } from '../components/Icones';
import { Pertinence } from '../components/Pertinence';
import { TicketOpportunite } from '../components/TicketOpportunite';
import { actualiteId, labels, sendFeedback, type Fiche } from '../data/api';
import { formatDate } from '../format';
import type { EtatRapport } from '../hooks/useRapport';
import { naviguer } from '../router';
import { retenir } from '../storage/historique';

const DUREE_ANNULATION_MS = 5000;

function RetourRapports() {
  return (
    <button className="back-link" onClick={() => naviguer('/rapports')}>
      ← Mes rapports
    </button>
  );
}

function Fait({
  fait,
  media,
}: {
  fait: Fiche['faits'][number];
  media: string;
}) {
  return (
    <article className="fact-box report-fact">
      <NatureLabel fact />
      <p>{fait.enonce}</p>
      {fait.citation !== 'inconnu' && (
        <blockquote>« {fait.citation} »</blockquote>
      )}
      <a href={fait.source_url} target="_blank" rel="noreferrer">
        {media} →
      </a>
    </article>
  );
}

export function Rapport({
  id,
  entete,
  etat,
}: {
  id: string;
  entete: ReactNode;
  etat: EtatRapport;
}) {
  if (etat.statut !== 'pret') {
    return (
      <div className="screen-enter">
        {entete}
        <main className="page analysis-page">
          <RetourRapports />
          <div className="reports-state">
            <h2>
              {etat.statut === 'erreur'
                ? 'Impossible de charger le rapport.'
                : 'Chargement du rapport…'}
            </h2>
          </div>
        </main>
      </div>
    );
  }

  const fiches = etat.fiches.filter((fiche) => actualiteId(fiche) === id);

  if (fiches.length === 0) {
    return (
      <div className="screen-enter">
        {entete}
        <main className="page analysis-page">
          <RetourRapports />
          <div className="reports-state">
            <h2>
              Ce rapport n’existe pas ou ne correspond pas à votre ciblage.
            </h2>
          </div>
        </main>
      </div>
    );
  }

  return <ContenuRapport key={id} fiches={fiches} entete={entete} />;
}

function ContenuRapport({
  fiches,
  entete,
}: {
  fiches: Fiche[];
  entete: ReactNode;
}) {
  const [ecartees, setEcartees] = useState<string[]>([]);
  const [retenues, setRetenues] = useState<string[]>([]);
  const [annulable, setAnnulable] = useState<string | null>(null);
  const [groupeOuvert, setGroupeOuvert] = useState(false);
  const minuteur = useRef<number | null>(null);
  const actualite = fiches[0];
  const visibles = fiches.filter(
    (fiche) => !ecartees.includes(fiche.id) && !retenues.includes(fiche.id),
  );
  const traitees = ecartees.length + retenues.length;

  // L'écart n'est envoyé qu'une fois le délai d'annulation passé
  const confirmerEcart = (ficheId: string) => {
    void sendFeedback(ficheId, 'ecartee');
    setAnnulable(null);
  };

  const ecarter = (ficheId: string) => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    if (annulable) confirmerEcart(annulable);
    setEcartees((ids) => [...ids, ficheId]);
    setAnnulable(ficheId);
    minuteur.current = window.setTimeout(
      () => confirmerEcart(ficheId),
      DUREE_ANNULATION_MS,
    );
  };

  const annuler = () => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    setEcartees((ids) => ids.filter((ficheId) => ficheId !== annulable));
    setAnnulable(null);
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

  return (
    <div className="screen-enter">
      {entete}
      <main className="page analysis-page">
        <RetourRapports />
        <header className="article-heading impact-heading">
          <div className="article-meta">
            <Badge>{labels.familles[actualite.famille]}</Badge>
            <time>{formatDate(actualite.signal.date)}</time>
          </div>
          <h1>{actualite.signal.titre}</h1>
          <div className="article-source-row">
            <span>{actualite.signal.media}</span>
            <a href={actualite.signal.url} target="_blank" rel="noreferrer">
              Lire l’article ↗
            </a>
            <Pertinence value={Math.round(actualite.score_filtre * 100)} long />
          </div>
        </header>
        <section className="hypothesis-box implication-box">
          <div className="box-heading">
            <span className="detail-label">Ce que ça implique</span>
            <NatureLabel confidence="moyen" />
          </div>
          <p>{actualite.ce_que_ca_implique}</p>
        </section>
        <section className="facts-section">
          <div className="section-title">
            <span className="eyebrow">Éléments sourcés</span>
            <h2>Les faits</h2>
          </div>
          <div className="report-facts-grid">
            {actualite.faits.map((fait) => (
              <Fait
                key={fait.enonce}
                fait={fait}
                media={actualite.signal.media}
              />
            ))}
          </div>
        </section>
        {actualite.groupe && (
          <section className="related-block">
            <button onClick={() => setGroupeOuvert(!groupeOuvert)}>
              Autres articles sur ce sujet ({actualite.groupe.nb_articles}){' '}
              <Chevron open={groupeOuvert} />
            </button>
            {groupeOuvert && (
              <div>
                {actualite.groupe.sources.map((source) => (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    key={source.url}
                  >
                    {source.libelle} ↗
                  </a>
                ))}
              </div>
            )}
          </section>
        )}
        <EntreprisesRapprochees
          fiches={fiches}
          onSelect={(ficheId) =>
            document
              .getElementById(`opp-${ficheId}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        />
        <section className="opportunities-section">
          <div className="opportunities-heading">
            <div>
              <span className="eyebrow">Fiches d’opportunité</span>
              <h2>Opportunités à examiner</h2>
            </div>
            <div className="progress-count">
              <span>Traitées</span>
              <strong>
                {traitees} <i>/</i> {fiches.length}
              </strong>
            </div>
          </div>
          <div className="opportunity-list">
            {visibles.map((fiche, index) => (
              <TicketOpportunite
                key={fiche.id}
                fiche={fiche}
                initiallyOpen={index === 0}
                onRetenir={() => {
                  setRetenues((ids) => [...ids, fiche.id]);
                  retenir(fiche);
                  void sendFeedback(fiche.id, 'retenue');
                }}
                onEcarter={() => ecarter(fiche.id)}
              />
            ))}
          </div>
          {traitees === fiches.length && (
            <aside className="completion-banner simple-completion">
              <span className="completion-icon">
                <IconeCheck />
              </span>
              <div>
                <h3>
                  Toutes les opportunités de cette actualité sont traitées
                </h3>
                <RetourRapports />
              </div>
            </aside>
          )}
        </section>
        <footer className="disclaimer">
          Les faits proviennent des sources citées. La chaîne d’impact et
          l’opportunité sont des hypothèses de l’IA, à vérifier avant de
          contacter un client.
        </footer>
      </main>
      {annulable && (
        <div className="toast">
          Opportunité écartée <span>·</span>{' '}
          <button onClick={annuler}>Annuler</button>
        </div>
      )}
    </div>
  );
}
