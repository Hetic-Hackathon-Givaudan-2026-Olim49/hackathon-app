// Petits éléments communs au schéma et à la liste mobile.

import type { Vue } from './geometrie';

export function Etiquette({ cited }: { cited: boolean }) {
  return (
    <span className={`orbit-tag ${cited ? 'is-cited' : 'is-uncited'}`}>
      {cited ? 'Citée' : 'Non citée'}
    </span>
  );
}

export function IconeAnneaux() {
  return (
    <svg className="orbit-rings-icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="3.5" />
      <circle cx="10" cy="10" r="8" />
    </svg>
  );
}

/** Contrôle segmenté « Ce que dit l’article » / « Ce que révèle Givaudan Match ». */
export function ControleVue({
  vue,
  onChange,
}: {
  vue: Vue;
  onChange: (vue: Vue) => void;
}) {
  return (
    <div
      className="orbit-toggle"
      role="group"
      aria-label="Ce que montre le schéma"
    >
      <button
        type="button"
        aria-pressed={vue === 'article'}
        onClick={() => onChange('article')}
      >
        Ce que dit l’article
      </button>
      <button
        type="button"
        aria-pressed={vue === 'revele'}
        onClick={() => onChange('revele')}
      >
        Ce que révèle Givaudan Match
      </button>
    </div>
  );
}

export function PiedOrbite({
  phrase,
  autres,
  echelle,
  onShowAll,
  onRevoir,
  refPied,
}: {
  phrase: string;
  /** Libellé du lien « + N autres entreprises », absent s’il n’y en a pas. */
  autres?: string;
  /** Légende « Plus près = plus concernée » (schéma uniquement). */
  echelle?: boolean;
  onShowAll?: () => void;
  onRevoir: () => void;
  refPied: (el: HTMLElement | null) => void;
}) {
  return (
    <footer className="orbit-footer" ref={refPied}>
      <p className="orbit-sentence">{phrase}</p>
      <div className="orbit-footer-tools">
        {echelle && (
          <span className="orbit-scale-hint">
            <IconeAnneaux /> Plus près = plus concernée
          </span>
        )}
        {autres && (
          <button type="button" className="orbit-link" onClick={onShowAll}>
            {autres}
          </button>
        )}
        <button type="button" className="orbit-link" onClick={onRevoir}>
          ↻ Revoir l’animation
        </button>
      </div>
    </footer>
  );
}
