// Liste triée par score décroissant (mobile, < 700 px).

import { Etiquette } from './elements';
import {
  anneauDe,
  libelleAria,
  type OrbitThresholds,
  type RelatedCompany,
} from './geometrie';

export function OrbiteListe({
  companies,
  seuils,
  refAnime,
  onSelect,
}: {
  /** Entreprises à afficher, déjà triées. */
  companies: RelatedCompany[];
  seuils: OrbitThresholds;
  refAnime: (cle: string) => (el: HTMLElement | null) => void;
  onSelect: (companyId: string) => void;
}) {
  return (
    <>
      <p className="orbit-list-hint">En haut = plus concernée</p>
      <ul className="orbit-list">
        {companies.map((company) => {
          // 3 points pleins = anneau intérieur, 2 = milieu, 1 = extérieur
          const pleins = 3 - anneauDe(company.score, seuils);
          return (
            <li key={company.id}>
              <button
                type="button"
                ref={refAnime(`ligne-${company.id}`)}
                className={`orbit-row ${company.cited ? 'is-cited' : 'is-uncited'}`}
                aria-label={libelleAria(company)}
                onClick={() => onSelect(company.id)}
              >
                <span className="orbit-proximity" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className={i < pleins ? 'on' : ''} />
                  ))}
                </span>
                <span className="orbit-row-text">
                  <span className="orbit-row-head">
                    <strong>{company.name}</strong>
                    <span ref={refAnime(`etiquette-ligne-${company.id}`)}>
                      <Etiquette cited={company.cited} />
                    </span>
                  </span>
                  <span className="orbit-row-reason">{company.reason}</span>
                </span>
                <span className="orbit-row-chevron" aria-hidden="true">
                  ›
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
