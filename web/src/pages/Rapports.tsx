import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../components/Badges';
import { IconeEtincelle } from '../components/Icones';
import { ModalAnalyse } from '../components/ModalAnalyse';
import { Pertinence } from '../components/Pertinence';
import { actualiteId, libelleFamille, type Fiche } from '../data/api';
import { formatDate } from '../format';
import type { EtatRapport } from '../hooks/useRapport';
import { naviguer } from '../router';
import { useHistorique } from '../storage/historique';

type Periode = '7' | '30' | 'all';

const JOUR_MS = 86_400_000;

function ouvrir(id: string) {
  naviguer(`/rapports/${encodeURIComponent(id)}`);
}

export function Rapports({
  entete,
  etat,
  onRecharger,
}: {
  entete: ReactNode;
  etat: EtatRapport;
  onRecharger: () => void;
}) {
  const historique = useHistorique();
  const enAttente = etat.statut === 'pret' ? etat.enAttente : 0;
  const [periode, setPeriode] = useState<Periode>('30');
  const [modal, setModal] = useState(false);
  const fiches = useMemo(
    () => (etat.statut === 'pret' ? etat.fiches : []),
    [etat],
  );

  // Regroupe les fiches par actualité, sur la période choisie
  const actualites = useMemo(() => {
    const groupes = new Map<string, Fiche[]>();
    const plusRecente = Math.max(
      ...fiches.map((fiche) => new Date(fiche.signal.date ?? 0).getTime()),
    );
    fiches
      .filter((fiche) => {
        // Une actualité sans date reste visible quelle que soit la période
        if (periode === 'all' || !fiche.signal.date) return true;
        const age =
          (plusRecente - new Date(fiche.signal.date).getTime()) / JOUR_MS;
        return age <= Number(periode);
      })
      .forEach((fiche) => {
        const id = actualiteId(fiche);
        groupes.set(id, [...(groupes.get(id) ?? []), fiche]);
      });
    return [...groupes.entries()];
  }, [fiches, periode]);

  return (
    <div className="screen-enter">
      {entete}
      <main className="page reports-page">
        <div className="reports-title-row">
          <div className="page-title">
            <span className="eyebrow">Veille par impact</span>
            <h1>Vos rapports d’analyse</h1>
            <p>Les actualités rapprochées de vos entreprises.</p>
          </div>
          <button className="button secondary" onClick={() => setModal(true)}>
            <IconeEtincelle /> Analyser un article
          </button>
        </div>
        <aside className="insight-banner api-banner">
          <span className="spark">
            <IconeEtincelle />
          </span>
          <div>
            <p>
              <strong>{actualites.length} actualités</strong> ·{' '}
              <strong>{fiches.length} opportunités</strong> pour votre ciblage
            </p>
            {enAttente > 0 && (
              <small>
                <span className="live-dot" /> {enAttente} nouvelle
                {enAttente > 1 ? 's' : ''} en cours d’analyse
              </small>
            )}
          </div>
        </aside>
        <div className="reports-toolbar">
          <span>Période</span>
          {(['7', '30', 'all'] as const).map((valeur) => (
            <button
              key={valeur}
              className={periode === valeur ? 'selected' : ''}
              onClick={() => setPeriode(valeur)}
            >
              {valeur === 'all' ? 'Tout' : `${valeur} jours`}
            </button>
          ))}
        </div>
        {etat.statut === 'chargement' ? (
          <div
            className="reports-list skeleton-list"
            aria-label="Chargement des rapports"
          >
            {[0, 1, 2].map((item) => (
              <div className="report-card skeleton-card" key={item}>
                <i />
                <div>
                  <i />
                  <i />
                  <i />
                </div>
                <i />
              </div>
            ))}
          </div>
        ) : etat.statut === 'erreur' ? (
          <div className="reports-state error-state">
            <span className="state-mark">!</span>
            <h2>Impossible de charger les rapports.</h2>
            <p>Un problème temporaire est survenu.</p>
            <button className="button secondary" onClick={onRecharger}>
              Réessayer
            </button>
          </div>
        ) : actualites.length === 0 ? (
          <div className="reports-state">
            <span className="state-mark">0</span>
            <h2>Aucune actualité ne concerne votre ciblage cette semaine.</h2>
            <p>La veille continue. Les prochains signaux apparaîtront ici.</p>
          </div>
        ) : (
          <div className="reports-list">
            {actualites.map(([id, items], index) => {
              const premiere = items[0];
              const retenues = historique.filter(
                (item) => actualiteId(item.fiche) === id,
              ).length;
              return (
                // div et non button : la carte contient le bouton « i » de la pertinence
                <div
                  className="report-card impact-report-card"
                  key={id}
                  role="link"
                  tabIndex={0}
                  style={{ '--delay': `${index * 90}ms` } as CSSProperties}
                  onClick={() => ouvrir(id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') ouvrir(id);
                  }}
                >
                  <div className="report-meta">
                    <span className={`status ${index > 1 ? 'read' : ''}`}>
                      <span />
                      {index > 1 ? 'Lu' : 'Nouveau'}
                    </span>
                    <time>
                      {formatDate(premiere.signal.date).replace(' 2026', '')}
                    </time>
                  </div>
                  <div className="report-main">
                    <div className="report-family">
                      <Badge>{libelleFamille(premiere.famille)}</Badge>
                      <span>{premiere.signal.media}</span>
                    </div>
                    <h2>{premiere.signal.titre}</h2>
                    <div className="report-tags">
                      <span>
                        {items.length} opportunité{items.length > 1 ? 's' : ''}
                      </span>
                      {retenues > 0 && (
                        <span className="report-retenues">
                          {retenues} retenue{retenues > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="report-side">
                    <Pertinence
                      value={Math.round(premiere.score_filtre * 100)}
                    />
                    <span className="open-link">Ouvrir →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      {modal && (
        <ModalAnalyse
          onClose={() => setModal(false)}
          onCree={(id) => {
            setModal(false);
            // Les nouvelles fiches sont lues dans un rapport rechargé
            onRecharger();
            ouvrir(id);
          }}
        />
      )}
    </div>
  );
}
