// Section « Entreprises rapprochées de l’actualité » de la page Rapport.
// Variante A « Révélation + Orbites fixes » : animation en 3 temps à la première
// ouverture (Web Animations API), puis un état final immobile et interactif.

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useMediaQuery';

export type RelatedCompany = {
  id: string;
  name: string;
  cited: boolean;
  /** Score de rattachement : jamais affiché, seule la position le traduit. */
  score: number;
  reason: string;
  segment: string;
};

export type OrbitThresholds = {
  /** Score minimum pour l’anneau intérieur. */
  inner: number;
  /** Score minimum pour l’anneau du milieu. */
  middle: number;
};

type Vue = 'article' | 'revele';
type Lecture = { mode: 'complet' | 'revele'; n: number };

// Géométrie du schéma
const LARGEUR = 920;
const HAUTEUR = 540;
const CX = 460;
const CY = 270;
const ANNEAUX = [100, 165, 230];
const R0 = 200;
const MAX_ENTREPRISES = 8;
const SEUIL_COMPACT = 6;
const SEUILS_DEFAUT: OrbitThresholds = { inner: 3.8, middle: 2.6 };
const ANGLES: Record<number, number[]> = {
  1: [-30],
  4: [-30, 155, -140, 35],
  8: [-25, 155, 25, -155, -75, 105, -110, 65],
};

// Courbes et durées de l’animation
const SORTIE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const REBOND = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const DUREE_TOTALE_MS = 2700;
const DECALAGE_REVELE_MS = -800;

const cleVue = (reportId: string) => `gm:reveal-seen:${reportId}`;

function dejaVu(reportId: string): boolean {
  try {
    return localStorage.getItem(cleVue(reportId)) !== null;
  } catch {
    return false;
  }
}

function marquerVu(reportId: string) {
  try {
    localStorage.setItem(cleVue(reportId), new Date().toISOString());
  } catch {
    // Stockage indisponible : la révélation sera rejouée, sans gravité
  }
}

function anneauDe(score: number, seuils: OrbitThresholds): number {
  if (score >= seuils.inner) return 0;
  if (score >= seuils.middle) return 1;
  return 2;
}

function anglesPour(n: number): number[] {
  return ANGLES[n] ?? Array.from({ length: n }, (_, i) => -90 + (i * 360) / n);
}

function pluriel(n: number, singulier: string, plurielTexte: string) {
  return `${n} ${n > 1 ? plurielTexte : singulier}`;
}

type Placement = RelatedCompany & {
  anneau: number;
  rayon: number;
  angle: number;
  x: number;
  y: number;
  aDroite: boolean;
  /** Début de l’apparition pendant le balayage (entreprises non citées). */
  apparition: number;
};

function placer(
  companies: RelatedCompany[],
  seuils: OrbitThresholds,
): Placement[] {
  const angles = anglesPour(companies.length);
  return companies.map((company, rang) => {
    const anneau = anneauDe(company.score, seuils);
    const rayon = ANNEAUX[anneau];
    const angle = angles[rang];
    const rad = (angle * Math.PI) / 180;
    return {
      ...company,
      anneau,
      rayon,
      angle,
      x: CX + rayon * Math.cos(rad),
      y: CY + rayon * Math.sin(rad),
      aDroite: Math.cos(rad) >= 0,
      apparition: 800 + (((((angle + 90) % 360) + 360) % 360) / 360) * 1200,
    };
  });
}

function phrase(vue: Vue, companies: RelatedCompany[]): string {
  const n = companies.length;
  const citees = companies.filter((c) => c.cited);
  const k = n - citees.length;

  if (vue === 'article') {
    if (citees.length === 0) return 'L’article ne cite aucune entreprise.';
    if (citees.length === 1)
      return `L’article ne cite qu’une entreprise : ${citees[0].name}.`;
    return `L’article ne cite que ${citees.length} entreprises.`;
  }

  const concernees = pluriel(
    n,
    'entreprise concernée',
    'entreprises concernées',
  );
  if (k === 0) return `${concernees}.`;
  if (k === n) return `${concernees}, que l’article ne mentionne pas.`;
  return `${concernees}, dont ${k} que l’article ne mentionne pas.`;
}

function libelleAria(company: RelatedCompany) {
  const raison = company.reason.replace(/\.$/, '');
  return `${company.name}, ${company.cited ? 'citée' : 'non citée'} : ${raison}. Ouvrir son ticket.`;
}

function Etiquette({ cited }: { cited: boolean }) {
  return (
    <span className={`orbit-tag ${cited ? 'is-cited' : 'is-uncited'}`}>
      {cited ? 'Citée' : 'Non citée'}
    </span>
  );
}

function IconeAnneaux() {
  return (
    <svg className="orbit-rings-icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="3.5" />
      <circle cx="10" cy="10" r="8" />
    </svg>
  );
}

type Refs = Map<string, HTMLElement | null>;

export function RelatedCompaniesOrbit({
  reportId,
  signalLabel,
  companies,
  onCompanySelect,
  onShowAll,
  thresholds = SEUILS_DEFAUT,
  skipReveal = false,
}: {
  reportId: string;
  signalLabel: string;
  companies: RelatedCompany[];
  onCompanySelect?: (companyId: string) => void;
  /** Lien « + N autres entreprises » (au-delà de 8). */
  onShowAll?: () => void;
  thresholds?: OrbitThresholds;
  /** Affiche directement l’état final (ex. ouverture sur un #ticket-…). */
  skipReveal?: boolean;
}) {
  const reduit = usePrefersReducedMotion();
  const mobile = useMediaQuery('(max-width: 699px)');
  const [vue, setVue] = useState<Vue>('revele');
  const [actif, setActif] = useState<string | null>(null);
  const [lecture, setLecture] = useState<Lecture | null>(() =>
    skipReveal || dejaVu(reportId) ? null : { mode: 'complet', n: 0 },
  );

  const refs = useRef<Refs>(new Map());
  const animations = useRef<Animation[]>([]);
  const lectureCompleteEnCours = useRef(false);

  const triees = [...companies].sort((a, b) => b.score - a.score);
  const affichees = triees.slice(0, MAX_ENTREPRISES);
  const autres = triees.length - affichees.length;
  const placements = placer(affichees, thresholds);
  const nbCitees = companies.filter((c) => c.cited).length;
  const nbNonCitees = companies.length - nbCitees;
  const compact = affichees.length > SEUIL_COMPACT;

  const ref = (cle: string) => (el: HTMLElement | null) => {
    refs.current.set(cle, el);
  };

  const annuler = useCallback(() => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  }, []);

  // Joue l’animation sur le schéma (ordinateur)
  const jouerSchema = useCallback(
    (mode: Lecture['mode']) => {
      const decalage = mode === 'complet' ? 0 : DECALAGE_REVELE_MS;
      const anime = (
        cle: string,
        images: Keyframe[],
        debut: number,
        duree: number,
        easing = SORTIE,
      ) => {
        const el = refs.current.get(cle);
        if (!el) return;
        animations.current.push(
          el.animate(images, {
            delay: Math.max(0, debut + decalage),
            duration: duree,
            easing,
            fill: 'backwards',
          }),
        );
      };
      const fondu = [{ opacity: 0 }, { opacity: 1 }];
      const revelation = [
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0 0 0)' },
      ];
      const rebond = [
        { opacity: 0, transform: 'scale(0.6)' },
        { opacity: 1, transform: 'scale(1)' },
      ];

      // Temps 1 · Ce que dit l’article
      if (mode === 'complet') {
        anime(
          'centre',
          [
            { opacity: 0, transform: 'translate(-50%, -50%) scale(0.8)' },
            { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          ],
          0,
          300,
        );
        anime('legende-citee', fondu, 500, 300);
      }

      // Temps 2 · Ce que révèle Givaudan Match
      anime(
        'balayage',
        [
          { transform: 'rotate(-90deg)', opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.08 },
          { opacity: 1, offset: 0.85 },
          { transform: 'rotate(270deg)', opacity: 0, offset: 1 },
        ],
        800,
        1200,
        'linear',
      );
      anime('legende-revelee', fondu, 900, 300);

      // Temps 3 · Les orbites
      anime('anneaux', fondu, 2200, 400);
      anime('pied', fondu, 2200, 300);

      placements.forEach((p) => {
        const rad = (p.angle * Math.PI) / 180;
        const dx = (R0 - p.rayon) * Math.cos(rad);
        const dy = (R0 - p.rayon) * Math.sin(rad);
        const glisser = (debut: number) => {
          anime(
            `noeud-${p.id}`,
            [
              { transform: `translate(${dx}px, ${dy}px)` },
              { transform: 'translate(0, 0)' },
            ],
            debut,
            400,
          );
          anime(
            `trait-${p.id}`,
            [
              { transform: `rotate(${p.angle}deg) scaleX(${R0 / p.rayon})` },
              { transform: `rotate(${p.angle}deg) scaleX(1)` },
            ],
            debut,
            400,
          );
        };

        if (p.cited) {
          if (mode !== 'complet') return; // les citées restent en place
          anime(`trace-${p.id}`, revelation, 250, 300);
          anime(`point-${p.id}`, fondu, 400, 300);
          anime(`carte-${p.id}`, fondu, 400, 300);
          anime(`etiquette-${p.id}`, rebond, 550, 260, REBOND);
          glisser(2300);
          return;
        }

        const t = p.apparition;
        anime(`trace-${p.id}`, revelation, t, 300);
        anime(`point-${p.id}`, fondu, t + 150, 250);
        anime(
          `carte-${p.id}`,
          [
            { opacity: 0, transform: 'scale(0.92)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          t + 150,
          250,
        );
        anime(`etiquette-${p.id}`, rebond, t + 350, 260, REBOND);
        glisser(Math.max(2300, t + 610));
      });
    },
    [placements],
  );

  // Joue l’animation sur la liste (mobile)
  const jouerListe = useCallback(
    (mode: Lecture['mode']) => {
      const decalage = mode === 'complet' ? 0 : DECALAGE_REVELE_MS;
      const anime = (
        cle: string,
        images: Keyframe[],
        debut: number,
        duree: number,
        easing = SORTIE,
      ) => {
        const el = refs.current.get(cle);
        if (!el) return;
        animations.current.push(
          el.animate(images, {
            delay: Math.max(0, debut + decalage),
            duration: duree,
            easing,
            fill: 'backwards',
          }),
        );
      };
      const entree = [
        { opacity: 0, transform: 'translateX(-10px)' },
        { opacity: 1, transform: 'translateX(0)' },
      ];
      const rebond = [
        { opacity: 0, transform: 'scale(0.6)' },
        { opacity: 1, transform: 'scale(1)' },
      ];

      let rangNonCitee = 0;
      triees.forEach((company) => {
        if (company.cited) {
          if (mode !== 'complet') return;
          anime(`ligne-${company.id}`, entree, 200, 280);
          anime(`etiquette-ligne-${company.id}`, rebond, 350, 260, REBOND);
          return;
        }
        const debut = 900 + rangNonCitee * 250;
        rangNonCitee += 1;
        anime(`ligne-${company.id}`, entree, debut, 280);
        anime(
          `etiquette-ligne-${company.id}`,
          rebond,
          debut + 150,
          260,
          REBOND,
        );
      });
      anime('pied', [{ opacity: 0 }, { opacity: 1 }], 1800, 300);
    },
    [triees],
  );

  // Lance l’animation demandée avant l’affichage (pas de clignotement)
  useLayoutEffect(() => {
    if (!lecture) return;
    annuler();
    if (reduit) {
      if (lecture.mode === 'complet') marquerVu(reportId);
      return;
    }

    if (mobile) jouerListe(lecture.mode);
    else jouerSchema(lecture.mode);

    if (lecture.mode !== 'complet') return;
    lectureCompleteEnCours.current = true;
    const timer = window.setTimeout(() => {
      lectureCompleteEnCours.current = false;
      marquerVu(reportId);
    }, DUREE_TOTALE_MS);
    return () => window.clearTimeout(timer);
    // Ne rejoue que sur une nouvelle demande de lecture
  }, [lecture]);

  // En quittant la page pendant la première lecture, la révélation compte comme vue
  useEffect(
    () => () => {
      annuler();
      if (lectureCompleteEnCours.current) marquerVu(reportId);
    },
    [annuler, reportId],
  );

  if (companies.length === 0) return null;

  const choisirVue = (nouvelle: Vue) => {
    if (nouvelle === vue) return;
    annuler();
    setActif(null);
    setVue(nouvelle);
    if (nouvelle === 'revele') setLecture({ mode: 'revele', n: Date.now() });
  };

  const revoir = () => {
    setActif(null);
    setVue('revele');
    setLecture({ mode: 'complet', n: Date.now() });
  };

  const selectionner = (companyId: string) => onCompanySelect?.(companyId);

  const controle = (
    <div
      className="orbit-toggle"
      role="group"
      aria-label="Ce que montre le schéma"
    >
      <button
        type="button"
        aria-pressed={vue === 'article'}
        onClick={() => choisirVue('article')}
      >
        Ce que dit l’article
      </button>
      <button
        type="button"
        aria-pressed={vue === 'revele'}
        onClick={() => choisirVue('revele')}
      >
        Ce que révèle Givaudan Match
      </button>
    </div>
  );

  const pied = (
    <footer className="orbit-footer" ref={ref('pied')}>
      <p className="orbit-sentence">{phrase(vue, companies)}</p>
      <div className="orbit-footer-tools">
        {!mobile && (
          <span className="orbit-scale-hint">
            <IconeAnneaux /> Plus près = plus concernée
          </span>
        )}
        {autres > 0 && (
          <button type="button" className="orbit-link" onClick={onShowAll}>
            + {pluriel(autres, 'autre entreprise', 'autres entreprises')}
          </button>
        )}
        <button type="button" className="orbit-link" onClick={revoir}>
          ↻ Revoir l’animation
        </button>
      </div>
    </footer>
  );

  const legendeCitee =
    nbCitees === 0
      ? 'Cité par l’article : aucune entreprise'
      : `Cité par l’article : ${pluriel(nbCitees, 'entreprise', 'entreprises')}`;
  const legendeRevelee = `Révélé par Givaudan Match : ${pluriel(
    nbNonCitees,
    'entreprise non citée',
    'entreprises non citées',
  )}`;

  if (mobile) {
    const lignes = vue === 'article' ? triees.filter((c) => c.cited) : triees;
    return (
      <section className="orbit-section is-mobile">
        <h2 className="orbit-title">Entreprises rapprochées de l’actualité</h2>
        {controle}
        <div className="orbit-signal">
          <span className="orbit-signal-dot" aria-hidden="true" />
          <div>
            <span className="orbit-signal-kicker">Signal détecté</span>
            <strong>{signalLabel}</strong>
          </div>
        </div>
        <div className="orbit-panel">
          <p className="orbit-list-hint">En haut = plus concernée</p>
          <ul className="orbit-list">
            {lignes.map((company) => {
              const anneau = anneauDe(company.score, thresholds);
              return (
                <li key={company.id}>
                  <button
                    type="button"
                    ref={ref(`ligne-${company.id}`)}
                    className={`orbit-row ${company.cited ? 'is-cited' : 'is-uncited'}`}
                    aria-label={libelleAria(company)}
                    onClick={() => selectionner(company.id)}
                  >
                    <span className="orbit-proximity" aria-hidden="true">
                      {[0, 1, 2].map((i) => (
                        <i key={i} className={i < 3 - anneau ? 'on' : ''} />
                      ))}
                    </span>
                    <span className="orbit-row-text">
                      <span className="orbit-row-head">
                        <strong>{company.name}</strong>
                        <span ref={ref(`etiquette-ligne-${company.id}`)}>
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
          {pied}
        </div>
      </section>
    );
  }

  return (
    <section className={`orbit-section vue-${vue}`}>
      <div className="orbit-header">
        <h2 className="orbit-title">Entreprises rapprochées de l’actualité</h2>
        {controle}
      </div>
      <div className="orbit-panel">
        <div className="orbit-legend">
          <span ref={ref('legende-citee')}>
            <i className="orbit-legend-line is-cited" aria-hidden="true" />
            {legendeCitee}
          </span>
          <span ref={ref('legende-revelee')} className="orbit-legend-revealed">
            <i className="orbit-legend-line is-uncited" aria-hidden="true" />
            {legendeRevelee}
          </span>
        </div>
        <div className="orbit-scroll">
          <div
            className={`orbit-stage ${compact ? 'is-compact' : ''} ${actif ? 'has-active' : ''}`}
            style={{ width: LARGEUR, height: HAUTEUR }}
          >
            <div ref={ref('anneaux')} aria-hidden="true">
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
              ref={ref('balayage')}
              className="orbit-sweep"
              style={{ left: CX, top: CY }}
              aria-hidden="true"
            />
            {placements.map((p) => (
              <div
                key={p.id}
                ref={ref(`trait-${p.id}`)}
                className={`orbit-line ${p.cited ? 'is-cited' : 'is-uncited'} ${actif === p.id ? 'is-active' : ''}`}
                style={{
                  left: CX,
                  top: CY,
                  width: p.rayon,
                  transform: `rotate(${p.angle}deg)`,
                }}
                aria-hidden="true"
              >
                <span ref={ref(`trace-${p.id}`)} className="orbit-stroke" />
              </div>
            ))}
            <div
              ref={ref('centre')}
              className="orbit-center"
              style={{ left: CX, top: CY }}
            >
              <span>Signal détecté</span>
              <strong>{signalLabel}</strong>
            </div>
            {placements.map((p) => (
              <div
                key={p.id}
                ref={ref(`noeud-${p.id}`)}
                className={`orbit-node ${p.cited ? 'is-cited' : 'is-uncited'} ${actif === p.id ? 'is-active' : ''}`}
                style={{ left: p.x, top: p.y }}
              >
                <span
                  ref={ref(`point-${p.id}`)}
                  className="orbit-dot"
                  aria-hidden="true"
                />
                <div
                  className={`orbit-card-slot ${p.aDroite ? 'is-right' : 'is-left'}`}
                >
                  <button
                    type="button"
                    ref={ref(`carte-${p.id}`)}
                    className="orbit-company"
                    aria-label={libelleAria(p)}
                    tabIndex={vue === 'article' && !p.cited ? -1 : 0}
                    onMouseEnter={() => setActif(p.id)}
                    onMouseLeave={() => setActif(null)}
                    onFocus={() => setActif(p.id)}
                    onBlur={() => setActif(null)}
                    onClick={() => selectionner(p.id)}
                  >
                    <span className="orbit-company-head">
                      <strong>{p.name}</strong>
                      <span ref={ref(`etiquette-${p.id}`)}>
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
        {pied}
      </div>
    </section>
  );
}
