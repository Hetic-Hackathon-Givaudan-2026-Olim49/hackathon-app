import { useEffect, useState, type ReactNode } from 'react';
import { Ticket } from '../components/ticket/Ticket';
import { entrepriseId, labels, type Famille } from '../data/api';
import { normaliser } from '../format';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { naviguer } from '../router';
import { ajouterNote, useHistorique } from '../storage/historique';
import { reperTicket } from '../tickets';

const familles = Object.entries(labels.familles) as [Famille, string][];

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

  // De la plus récente à la plus ancienne
  const triees = [...items].sort((a, b) =>
    b.retainedAt.localeCompare(a.retainedAt),
  );
  const terme = normaliser(recherche.trim());
  const filtres = triees.filter(
    ({ fiche, notes }) =>
      (famille === 'all' || fiche.famille === famille) &&
      normaliser(
        `${fiche.entreprise.nom} ${notes.map((n) => n.texte).join(' ')}`,
      ).includes(terme),
  );
  const filtreActif = terme !== '' || famille !== 'all';
  const effacer = () => {
    setRecherche('');
    setFamille('all');
  };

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
        {items.length === 0 ? (
          <div className="tk tk-termine">
            <h3>Aucune opportunité retenue pour l’instant.</h3>
            <p>Retenez-en une depuis un rapport pour la retrouver ici.</p>
            <button
              className="tk-bouton is-retenir"
              onClick={() => naviguer('/rapports')}
            >
              Voir mes rapports
            </button>
          </div>
        ) : (
          <>
            <div className="tk-outils">
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher une entreprise ou une note"
                aria-label="Rechercher une entreprise ou une note"
              />
              <span className="tk-compteur" role="status">
                {filtreActif
                  ? `${filtres.length} résultat${filtres.length > 1 ? 's' : ''}`
                  : `${items.length} opportunité${items.length > 1 ? 's' : ''} retenue${items.length > 1 ? 's' : ''}`}
              </span>
            </div>
            <div
              className="tk-filtres"
              role="group"
              aria-label="Filtrer par thème"
            >
              {[['all', 'Tous les thèmes'] as const, ...familles].map(
                ([code, libelle]) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={famille === code}
                    onClick={() => setFamille(code)}
                  >
                    {libelle}
                  </button>
                ),
              )}
            </div>
            {filtres.length === 0 ? (
              <div className="tk tk-termine">
                <h3>Aucune opportunité ne correspond à votre recherche.</h3>
                <button className="tk-bouton is-ecarter" onClick={effacer}>
                  Effacer la recherche
                </button>
              </div>
            ) : (
              <div className="tk-liste">
                {filtres.map((item, index) => (
                  <Ticket
                    key={item.fiche.id}
                    scope="history"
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
          </>
        )}
      </main>
    </div>
  );
}
