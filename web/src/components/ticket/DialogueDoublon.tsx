// « Signaler un doublon » : l'API demande l'autre fiche qui décrit la même nouvelle.
// Les candidates viennent du rapport déjà chargé : une par autre actualité, de la même
// entreprise si possible (deux fiches du même article ne sont jamais des doublons).

import { useEffect, useRef } from 'react';
import { actualiteId, entrepriseId, type Fiche } from '../../data/api';
import { formatDate } from '../../format';

export function candidatsDoublon(fiche: Fiche, toutes: Fiche[]): Fiche[] {
  const parActualite = new Map<string, Fiche>();
  for (const autre of toutes) {
    const actualite = actualiteId(autre);
    if (actualite === actualiteId(fiche)) continue;
    const memeEntreprise = entrepriseId(autre) === entrepriseId(fiche);
    if (!parActualite.has(actualite) || memeEntreprise) {
      parActualite.set(actualite, autre);
    }
  }
  return [...parActualite.values()];
}

export function DialogueDoublon({
  fiche,
  candidats,
  onChoisir,
  onFermer,
}: {
  fiche: Fiche;
  candidats: Fiche[];
  onChoisir: (autre: Fiche) => void;
  onFermer: () => void;
}) {
  const fermer = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fermer.current?.focus();
    const echap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [onFermer]);

  return (
    <div className="modal-backdrop" onMouseDown={onFermer}>
      <section
        className="article-modal tk-doublon-dialogue"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titre-doublon"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          ref={fermer}
          className="modal-close"
          onClick={onFermer}
          aria-label="Fermer"
        >
          ×
        </button>
        <span className="eyebrow">Signaler un doublon</span>
        <h2 id="titre-doublon">
          Quelle autre actualité raconte la même nouvelle ?
        </h2>
        <p>
          « {fiche.signal.titre} » ({fiche.signal.media}). Deux nouvelles sur le
          même thème mais sur des faits différents ne sont pas des doublons.
        </p>
        {candidats.length === 0 ? (
          <p className="tk-notes-vide">
            Aucune autre actualité dans votre rapport.
          </p>
        ) : (
          <ul className="tk-doublon-liste">
            {candidats.map((autre) => (
              <li key={autre.id}>
                <button type="button" onClick={() => onChoisir(autre)}>
                  <strong>{autre.signal.titre}</strong>
                  <span>
                    {autre.signal.media} · {formatDate(autre.signal.date)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
