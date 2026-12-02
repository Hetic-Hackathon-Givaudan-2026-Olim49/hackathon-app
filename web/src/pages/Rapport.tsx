import { useEffect, useState, type ReactNode } from 'react';
import { Badge, NatureLabel } from '../components/Badges';
import { Chevron, IconeCheck } from '../components/Icones';
import { Pertinence } from '../components/Pertinence';
import {
  RelatedCompaniesOrbit,
  type RelatedCompany,
} from '../components/orbite/RelatedCompaniesOrbit';
import {
  candidatsDoublon,
  DialogueDoublon,
} from '../components/ticket/DialogueDoublon';
import { Ticket } from '../components/ticket/Ticket';
import {
  actualiteId,
  entrepriseId,
  labels,
  libelleFamille,
  reportDuplicate,
  type Fiche,
} from '../data/api';
import { formatDate } from '../format';
import { useDecisions } from '../hooks/useDecisions';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import type { EtatRapport } from '../hooks/useRapport';
import { naviguer } from '../router';
import {
  idTicket,
  ouvrirPuisReperer,
  reperTicket,
  ticketDuHash,
} from '../tickets';

const DUREE_MESSAGE_MS = 5000;

function versEntreprise(fiche: Fiche): RelatedCompany {
  return {
    id: entrepriseId(fiche),
    name: fiche.entreprise.nom,
    cited: fiche.citee,
    score: fiche.score_rattachement ?? 0,
    reason: fiche.entreprise.raison,
    segment: fiche.entreprise.categories
      .map(
        (code) =>
          labels.categories[code as keyof typeof labels.categories] ?? code,
      )
      .join(', '),
  };
}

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
  onRecharger,
}: {
  id: string;
  entete: ReactNode;
  etat: EtatRapport;
  onRecharger: () => void;
}) {
  if (etat.statut !== 'pret') {
    return (
      <div className="screen-enter">
        {entete}
        <main className="page analysis-page">
          <RetourRapports />
          {etat.statut === 'erreur' ? (
            <div className="reports-state" role="alert">
              <h2>Impossible de charger le rapport.</h2>
              <button className="tk-bouton is-ecarter" onClick={onRecharger}>
                Réessayer
              </button>
            </div>
          ) : (
            <div className="tk-liste" aria-busy="true">
              {[0, 1, 2].map((item) => (
                <div className="tk tk-squelette" key={item}>
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>
          )}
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

  return (
    <ContenuRapport
      key={id}
      id={id}
      fiches={fiches}
      toutes={etat.fiches}
      entete={entete}
    />
  );
}

function ContenuRapport({
  id,
  fiches,
  toutes,
  entete,
}: {
  id: string;
  fiches: Fiche[];
  /** Toutes les fiches du rapport (candidates d'un doublon). */
  toutes: Fiche[];
  entete: ReactNode;
}) {
  const reduit = usePrefersReducedMotion();
  // Entreprise ciblée par un lien partagé (#ticket-{id}) à l'ouverture
  const [cibleInitiale] = useState(() => {
    const cible = ticketDuHash();
    return fiches.some((fiche) => entrepriseId(fiche) === cible) ? cible : null;
  });
  const [demandes, setDemandes] = useState<Record<string, number>>(() =>
    cibleInitiale ? { [cibleInitiale]: 1 } : {},
  );
  const [message, setMessage] = useState<string | null>(null);
  const [groupeOuvert, setGroupeOuvert] = useState(false);
  const [doublon, setDoublon] = useState<Fiche | null>(null);

  const signalerDoublon = (fiche: Fiche, autre: Fiche) => {
    setDoublon(null);
    reportDuplicate(fiche.id, autre.id).then(
      () => setMessage('Merci : le doublon est signalé.'),
      () => setMessage('Signalement non enregistré, réessayez plus tard.'),
    );
  };
  const decisions = useDecisions({ onMessage: setMessage });
  const { annulable } = decisions;
  // Seul le premier ticket est déplié à l'ouverture de la page
  const [premierOuvert] = useState(() => fiches[0].id);
  const actualite = fiches[0];
  const visibles = fiches.filter(
    (fiche) =>
      !decisions.estEcartee(fiche.id) && !decisions.estRetenue(fiche.id),
  );

  // Redirection d'une entreprise du schéma vers son ticket
  const ouvrirTicket = (companyId: string) => {
    const fiche = fiches.find((f) => entrepriseId(f) === companyId);
    if (!fiche) return;

    if (decisions.estRetenue(fiche.id)) {
      naviguer(`/historique?ticket=${encodeURIComponent(companyId)}`);
      return;
    }
    if (decisions.estEcartee(fiche.id)) {
      setMessage('Opportunité déjà écartée');
      return;
    }

    setDemandes((d) => ({ ...d, [companyId]: (d[companyId] ?? 0) + 1 }));
    window.history.replaceState(null, '', `#${idTicket(companyId)}`);
    // Laisse le ticket se déplier avant de défiler
    ouvrirPuisReperer(companyId, reduit);
  };

  useEffect(() => {
    if (!cibleInitiale) return;
    const timer = window.setTimeout(() => reperTicket(cibleInitiale, true), 50);
    return () => window.clearTimeout(timer);
  }, [cibleInitiale]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), DUREE_MESSAGE_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <div className="screen-enter">
      {entete}
      <main className="page analysis-page">
        <RetourRapports />
        <header className="article-heading impact-heading">
          <div className="article-meta">
            <Badge>{libelleFamille(actualite.famille)}</Badge>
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
        <RelatedCompaniesOrbit
          reportId={id}
          signalLabel={
            actualite.chaine_impact[0]?.fait ?? actualite.signal.titre
          }
          companies={fiches.map(versEntreprise)}
          onCompanySelect={ouvrirTicket}
          onShowAll={() =>
            document
              .querySelector('.opportunities-section')
              ?.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth' })
          }
          skipReveal={cibleInitiale !== null}
        />
        <section className="opportunities-section tk-section-rapport">
          <div className="tk-section-entete">
            <div>
              <h2>Opportunités à examiner</h2>
              <p>
                Ce sont des pistes, pas des certitudes : l’IA propose, vous
                décidez.
              </p>
            </div>
            <span className="tk-a-traiter" role="status">
              À traiter {visibles.length} / {fiches.length}
            </span>
          </div>
          {visibles.length > 0 ? (
            <div className="tk-liste">
              {visibles.map((fiche) => (
                <Ticket
                  key={fiche.id}
                  scope="report"
                  fiche={fiche}
                  initiallyOpen={fiche.id === premierOuvert}
                  retour={fiche.id === decisions.restauree}
                  demandeOuverture={demandes[entrepriseId(fiche)] ?? 0}
                  onArrivee={() => decisions.enregistrerRetenue(fiche)}
                  onRetenu={() => decisions.marquerRetenue(fiche.id)}
                  onEcarte={() => decisions.ecarter(fiche.id)}
                  onDoublon={() => setDoublon(fiche)}
                />
              ))}
            </div>
          ) : (
            <div className="tk tk-termine">
              <span className="tk-termine-icone" aria-hidden="true">
                <IconeCheck />
              </span>
              <h3>Toutes les opportunités de cette actualité sont traitées</h3>
              <p>
                Celles que vous avez retenues vous attendent dans l’Historique.
              </p>
              <button
                className="tk-bouton is-ecarter"
                onClick={() => naviguer('/rapports')}
              >
                ← Mes rapports
              </button>
            </div>
          )}
        </section>
        <footer className="disclaimer">
          Les faits proviennent des sources citées. La chaîne d’impact et
          l’opportunité sont des hypothèses de l’IA, à vérifier avant de
          contacter un client.
        </footer>
      </main>
      {doublon && (
        <DialogueDoublon
          fiche={doublon}
          candidats={candidatsDoublon(doublon, toutes)}
          onChoisir={(autre) => signalerDoublon(doublon, autre)}
          onFermer={() => setDoublon(null)}
        />
      )}
      {annulable ? (
        <div className="tk-message" role="status" key={annulable}>
          Opportunité écartée ·{' '}
          <button onClick={decisions.annuler}>Annuler</button>
        </div>
      ) : (
        message && (
          <div className="tk-message" role="status" key={message}>
            {message}
          </div>
        )
      )}
    </div>
  );
}
