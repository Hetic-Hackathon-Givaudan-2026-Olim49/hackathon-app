import { useEffect, useState, type ReactNode } from 'react';
import { TicketOpportunite } from '../components/TicketOpportunite';
import { entrepriseId, labels, type Famille } from '../data/api';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { ajouterNote, useHistorique } from '../storage/historique';
import { reperTicket } from '../tickets';

export function Historique({ entete }: { entete: ReactNode }) {
  const items = useHistorique();
  const reduit = usePrefersReducedMotion();
  const [recherche, setRecherche] = useState('');
  const [famille, setFamille] = useState<'all' | Famille>('all');
  // Ticket demandé depuis un rapport : /historique?ticket={id}
  const [cible] = useState(() =>
    new URLSearchParams(window.location.search).get('ticket'),
  );

  useEffect(() => {
    if (!cible) return;
    const timer = window.setTimeout(() => reperTicket(cible, reduit), 50);
    return () => window.clearTimeout(timer);
  }, [cible, reduit]);

  const filtres = items.filter(({ fiche, notes }) => {
    const texte =
      `${fiche.entreprise.nom} ${notes.map((n) => n.texte).join(' ')}`.toLowerCase();
    return (
      texte.includes(recherche.toLowerCase()) &&
      (famille === 'all' || fiche.famille === famille)
    );
  });

  return (
    <div className="screen-enter">
      {entete}
      <main className="page history-page">
        <div className="page-title">
          <span className="eyebrow">Décisions commerciales</span>
          <h1>Historique</h1>
          <p>
            Vos opportunités retenues, de la plus récente à la plus ancienne.
          </p>
        </div>
        {items.length > 0 && (
          <div className="history-tools">
            <input
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher une entreprise ou une note"
            />
            <select
              value={famille}
              onChange={(e) => setFamille(e.target.value as 'all' | Famille)}
            >
              <option value="all">Tous les thèmes</option>
              {Object.entries(labels.familles).map(([code, libelle]) => (
                <option value={code} key={code}>
                  {libelle}
                </option>
              ))}
            </select>
          </div>
        )}
        {items.length === 0 ? (
          <div className="reports-state">
            <span className="state-mark">0</span>
            <h2>Aucune opportunité retenue pour l’instant.</h2>
            <p>Retenez-en une depuis un rapport pour la retrouver ici.</p>
          </div>
        ) : filtres.length === 0 ? (
          <div className="reports-state">
            <h2>Aucune opportunité ne correspond à votre recherche.</h2>
          </div>
        ) : (
          <div className="opportunity-list">
            {filtres.map((item, index) => (
              <TicketOpportunite
                key={item.fiche.id}
                fiche={item.fiche}
                historique={item}
                initiallyOpen={
                  cible ? entrepriseId(item.fiche) === cible : index === 0
                }
                onAjouterNote={(texte) => ajouterNote(item.fiche.id, texte)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
