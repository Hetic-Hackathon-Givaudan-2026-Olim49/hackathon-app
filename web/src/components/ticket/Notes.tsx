// Bloc « Mes notes » d'un ticket de l'Historique.

import { useId, useState } from 'react';
import { formatDate } from '../../format';
import type { Note } from '../../storage/historique';

function IconeCadenas() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="4.5" y="9" width="11" height="8" rx="2" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

export function IconeCrayon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m13.5 3.5 3 3L7 16H4v-3l9.5-9.5Z" />
    </svg>
  );
}

/** Notes de la plus récente à la plus ancienne. */
export const notesRecentes = (notes: Note[]) => [...notes].reverse();

export function NotesTicket({
  notes,
  onAjouter,
}: {
  notes: Note[];
  onAjouter: (texte: string) => void;
}) {
  const [texte, setTexte] = useState('');
  const idChamp = useId();
  const vide = texte.trim() === '';

  const enregistrer = () => {
    if (vide) return;
    onAjouter(texte.trim());
    setTexte('');
  };

  return (
    <section className="tk-notes">
      <div className="tk-notes-entete">
        <h4>Mes notes</h4>
        <span>
          <IconeCadenas /> Visibles par moi seul
        </span>
      </div>
      {notes.length === 0 ? (
        <p className="tk-notes-vide">Pas encore de note.</p>
      ) : (
        <ul className="tk-notes-liste">
          {notesRecentes(notes).map((note) => (
            <li key={note.id}>
              <time>{formatDate(note.date)}</time>
              <p>{note.texte}</p>
            </li>
          ))}
        </ul>
      )}
      <label htmlFor={idChamp}>Ajouter une note</label>
      <textarea
        id={idChamp}
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
      />
      <div className="tk-notes-pied">
        <span>Pas de nom ni de coordonnées.</span>
        <button
          type="button"
          className="tk-bouton is-retenir"
          aria-disabled={vide}
          onClick={enregistrer}
        >
          Enregistrer
        </button>
      </div>
    </section>
  );
}
