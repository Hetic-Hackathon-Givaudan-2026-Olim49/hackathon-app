// Schéma en orbites fixes (ordinateur, ≥ 700 px).

import { useState } from 'react';
import { Etiquette } from './elements';
import {
  ANNEAUX,
  CX,
  CY,
  HAUTEUR,
  LARGEUR,
  libelleAria,
  type Placement,
  type Vue,
} from './geometrie';

export function OrbiteSchema({
  placements,
  signalLabel,
  vue,
  compact,
  refAnime,
  onSelect,
}: {
  placements: Placement[];
  signalLabel: string;
  vue: Vue;
  /** Cartes compactes au-delà de 6 entreprises. */
  compact: boolean;
  refAnime: (cle: string) => (el: HTMLElement | null) => void;
  onSelect: (companyId: string) => void;
}) {
  // Entreprise survolée ou focalisée au clavier (même comportement)
  const [actif, setActif] = useState<string | null>(null);
  const actifVisible = vue === 'article' ? null : actif;
  const classes = (p: Placement, base: string) =>
    `${base} ${p.cited ? 'is-cited' : 'is-uncited'} ${actifVisible === p.id ? 'is-active' : ''}`;

  return (
    <div className="orbit-scroll">
      <div
        className={`orbit-stage ${compact ? 'is-compact' : ''} ${actifVisible ? 'has-active' : ''}`}
        style={{ width: LARGEUR, height: HAUTEUR }}
      >
        <div ref={refAnime('anneaux')} aria-hidden="true">
          {ANNEAUX.map((rayon) => (
            <span
              key={rayon}
              className="orbit-ring"
              style={{
                left: CX - rayon,
                top: CY - rayon,
                width: rayon * 2,
                height: rayon * 2,
              }}
            />
          ))}
        </div>
        <div
          ref={refAnime('balayage')}
          className="orbit-sweep"
          style={{ left: CX, top: CY }}
          aria-hidden="true"
        />
        {placements.map((p) => (
          <div
            key={p.id}
            ref={refAnime(`trait-${p.id}`)}
            className={classes(p, 'orbit-line')}
            style={{
              left: CX,
              top: CY,
              width: p.rayon,
              transform: `rotate(${p.angle}deg)`,
            }}
            aria-hidden="true"
          >
            <span ref={refAnime(`trace-${p.id}`)} className="orbit-stroke" />
          </div>
        ))}
        <div
          ref={refAnime('centre')}
          className="orbit-center"
          style={{ left: CX, top: CY }}
        >
          <span>Signal détecté</span>
          <strong>{signalLabel}</strong>
        </div>
        {placements.map((p) => (
          <div
            key={p.id}
            ref={refAnime(`noeud-${p.id}`)}
            className={classes(p, 'orbit-node')}
            style={{ left: p.x, top: p.y }}
          >
            <span
              ref={refAnime(`point-${p.id}`)}
              className="orbit-dot"
              aria-hidden="true"
            />
            <div
              className={`orbit-card-slot ${p.aDroite ? 'is-right' : 'is-left'}`}
            >
              <button
                type="button"
                ref={refAnime(`carte-${p.id}`)}
                className="orbit-company"
                aria-label={libelleAria(p)}
                tabIndex={vue === 'article' && !p.cited ? -1 : 0}
                onMouseEnter={() => setActif(p.id)}
                onMouseLeave={() => setActif(null)}
                onFocus={() => setActif(p.id)}
                onBlur={() => setActif(null)}
                onClick={() => onSelect(p.id)}
              >
                <span className="orbit-company-head">
                  <strong>{p.name}</strong>
                  <span ref={refAnime(`etiquette-${p.id}`)}>
                    <Etiquette cited={p.cited} />
                  </span>
                </span>
                <span className="orbit-company-reason">{p.reason}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
