import { useEffect, useState } from 'react';
import { entrepriseId, labels, reportDuplicate, type Fiche } from '../data/api';
import { displayUnknown, formatDate } from '../format';
import type { Retenue } from '../storage/historique';
import { Badge, BadgeConfiance, BadgeNonCitee, NatureLabel } from './Badges';
import { Chevron, IconeCheck, IconeHorloge } from './Icones';

type Decision = 'retain' | 'dismiss';

export function TicketOpportunite({
  fiche,
  initiallyOpen = false,
  historique,
  onRetenir,
  onEcarter,
  onAjouterNote,
  demandeOuverture = 0,
}: {
  fiche: Fiche;
  initiallyOpen?: boolean;
  historique?: Retenue;
  onRetenir?: () => void;
  onEcarter?: () => void;
  onAjouterNote?: (texte: string) => void;
  /** Change de valeur quand un autre élément demande d'ouvrir ce ticket. */
  demandeOuverture?: number;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const [sortie, setSortie] = useState<Decision | null>(null);
  const [note, setNote] = useState('');
  const [doublon, setDoublon] = useState(false);

  useEffect(() => {
    if (demandeOuverture > 0) setOpen(true);
  }, [demandeOuverture]);

  const categories = fiche.entreprise.categories
    .map(
      (code) =>
        labels.categories[code as keyof typeof labels.categories] ?? code,
    )
    .join(', ');
  const pays = fiche.entreprise.pays
    .map((code) => labels.pays[code as keyof typeof labels.pays] ?? code)
    .join(', ');

  // Laisse l'animation de sortie se jouer avant de retirer le ticket
  const decider = (decision: Decision, action?: () => void) => {
    setOpen(false);
    setSortie(decision);
    window.setTimeout(() => action?.(), decision === 'retain' ? 600 : 400);
  };

  const signalerDoublon = () => {
    setDoublon(true);
    void reportDuplicate(fiche.id);
  };

  return (
    <article
      id={`ticket-${entrepriseId(fiche)}`}
      className={`opportunity-card ticket ${open ? 'is-open' : ''} ${sortie ? `is-${sortie}` : ''}`}
    >
      <button
        className="ticket-summary"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="ticket-title">
          <div className="brand-line">
            <h3>{fiche.entreprise.nom}</h3>
            {!fiche.citee && !historique && <BadgeNonCitee />}
          </div>
          <p>
            {historique
              ? `${labels.familles[fiche.famille]} · ${labels.types[fiche.opportunite.type_opportunite]}`
              : `${categories} · ${pays}`}
          </p>
        </div>
        <Chevron open={open} />
      </button>
      <div className="ticket-compact">
        {historique ? (
          <>
            <span>Retenue le {formatDate(historique.retainedAt)}</span>
            <span>{historique.notes.at(-1)?.texte ?? 'Aucune note'}</span>
            <Badge>
              {historique.notes.length} note
              {historique.notes.length > 1 ? 's' : ''}
            </Badge>
          </>
        ) : (
          <>
            <div className="opportunity-badges">
              <Badge>{labels.types[fiche.opportunite.type_opportunite]}</Badge>
              <Badge>{fiche.opportunite.division_givaudan}</Badge>
              <BadgeConfiance value={fiche.confiance} />
              <Badge>
                Fenêtre : {displayUnknown(fiche.opportunite.fenetre_action)}
              </Badge>
            </div>
            <p>{fiche.opportunite.hypothese}</p>
            <div className="compact-actions">
              <button
                className="button secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  decider('dismiss', onEcarter);
                }}
              >
                Écarter
              </button>
              <button
                className="button primary"
                onClick={(e) => {
                  e.stopPropagation();
                  decider('retain', onRetenir);
                }}
              >
                <IconeCheck /> Retenir
              </button>
            </div>
          </>
        )}
      </div>
      <div className="ticket-body">
        <div>
          <section className="fact-box matching-box">
            <div className="box-heading">
              <span className="detail-label">Pourquoi elle est rattachée</span>
              <NatureLabel fact />
            </div>
            <p>{fiche.entreprise.raison}</p>
            <a href={fiche.entreprise.source} target="_blank" rel="noreferrer">
              Base publique →
            </a>
          </section>
          <section className="hypothesis-box chain-section">
            <div className="box-heading">
              <span className="detail-label">La chaîne d’impact</span>
              <NatureLabel confidence={fiche.confiance} />
            </div>
            <div className="impact-links">
              {fiche.chaine_impact.map((maillon, index) => (
                <div className="impact-row" key={index}>
                  <span>
                    <small>Fait</small>
                    {maillon.fait}
                  </span>
                  <b>→</b>
                  <span>
                    <small>Conséquence</small>
                    {maillon.consequence}
                  </span>
                  <b>→</b>
                  <span>
                    <small>Impact sensoriel</small>
                    {maillon.impact_sensoriel}
                  </span>
                </div>
              ))}
            </div>
          </section>
          <section className="hypothesis-box offer-section">
            <div className="box-heading">
              <span className="detail-label">L’opportunité</span>
              <NatureLabel confidence={fiche.confiance} />
            </div>
            <div className="opportunity-badges">
              <Badge>{labels.types[fiche.opportunite.type_opportunite]}</Badge>
              <Badge>{fiche.opportunite.division_givaudan}</Badge>
              <BadgeConfiance value={fiche.confiance} />
            </div>
            <p>{fiche.opportunite.hypothese}</p>
            <div className="action-window">
              <IconeHorloge /> Fenêtre d’action :{' '}
              <strong>
                {displayUnknown(fiche.opportunite.fenetre_action)}
              </strong>
            </div>
          </section>
          <div className="source-list">
            <span className="detail-label">Sources</span>
            {fiche.sources.map((source) => (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                key={source.libelle}
              >
                {source.libelle} ↗
              </a>
            ))}
          </div>
          {historique && (
            <section className="notes-block">
              <div className="box-heading">
                <span className="detail-label">Mes notes</span>
                <small>Pas de nom ni de coordonnées</small>
              </div>
              {historique.notes.map((item) => (
                <div className="note-row" key={item.id}>
                  <time>{formatDate(item.date)}</time>
                  <p>{item.texte}</p>
                </div>
              ))}
              <label>
                Ajouter une note
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Votre note commerciale…"
                />
              </label>
              <button
                className="button primary"
                disabled={!note.trim()}
                onClick={() => {
                  onAjouterNote?.(note.trim());
                  setNote('');
                }}
              >
                Enregistrer
              </button>
            </section>
          )}
          {!historique && (
            <div className="ticket-footer">
              <button
                className="duplicate-link"
                disabled={doublon}
                onClick={signalerDoublon}
              >
                {doublon ? 'Doublon signalé' : 'Signaler un doublon'}
              </button>
              <div>
                <button
                  className="button secondary"
                  onClick={() => decider('dismiss', onEcarter)}
                >
                  Écarter
                </button>
                <button
                  className="button primary"
                  onClick={() => decider('retain', onRetenir)}
                >
                  <IconeCheck /> Retenir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
