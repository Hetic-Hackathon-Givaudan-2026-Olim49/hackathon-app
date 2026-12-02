// Scénarios d’animation de la révélation (temps 1, 2 et 3).
// Ils décrivent quoi animer et quand ; useRevelation se charge de les jouer.

import { R0, type Placement, type RelatedCompany } from './geometrie';

export type ModeLecture = 'complet' | 'revele';

/** Anime l’élément enregistré sous `cle` (délai en ms depuis le début). */
export type Animer = (
  cle: string,
  images: Keyframe[],
  debut: number,
  duree: number,
  easing?: string,
) => void;

export const SORTIE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const REBOND = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
export const DUREE_TOTALE_MS = 2700;
/** « Ce que révèle Givaudan Match » ne rejoue que les temps 2 et 3. */
export const DECALAGE_REVELE_MS = -800;

const FONDU = [{ opacity: 0 }, { opacity: 1 }];
const REVELATION_TRAIT = [
  { clipPath: 'inset(0 100% 0 0)' },
  { clipPath: 'inset(0 0 0 0)' },
];
const REBOND_ETIQUETTE = [
  { opacity: 0, transform: 'scale(0.6)' },
  { opacity: 1, transform: 'scale(1)' },
];

/** Schéma en orbites (ordinateur). */
export function scenarioSchema(
  animer: Animer,
  placements: Placement[],
  mode: ModeLecture,
) {
  // Temps 1 · Ce que dit l’article
  if (mode === 'complet') {
    animer(
      'centre',
      [
        { opacity: 0, transform: 'translate(-50%, -50%) scale(0.8)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
      ],
      0,
      300,
    );
    animer('legende-citee', FONDU, 500, 300);
  }

  // Temps 2 · Ce que révèle Givaudan Match
  animer(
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
  animer('legende-revelee', FONDU, 900, 300);

  // Temps 3 · Les orbites
  animer('anneaux', FONDU, 2200, 400);
  animer('pied', FONDU, 2200, 300);

  placements.forEach((p) => {
    // Glissement du rayon commun R0 vers l’anneau de l’entreprise
    const glisser = (debut: number) => {
      const rad = (p.angle * Math.PI) / 180;
      const dx = (R0 - p.rayon) * Math.cos(rad);
      const dy = (R0 - p.rayon) * Math.sin(rad);
      animer(
        `noeud-${p.id}`,
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0, 0)' },
        ],
        debut,
        400,
      );
      animer(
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
      animer(`trace-${p.id}`, REVELATION_TRAIT, 250, 300);
      animer(`point-${p.id}`, FONDU, 400, 300);
      animer(`carte-${p.id}`, FONDU, 400, 300);
      animer(`etiquette-${p.id}`, REBOND_ETIQUETTE, 550, 260, REBOND);
      glisser(2300);
      return;
    }

    // Apparition au passage du balayage
    const t = p.apparition;
    animer(`trace-${p.id}`, REVELATION_TRAIT, t, 300);
    animer(`point-${p.id}`, FONDU, t + 150, 250);
    animer(
      `carte-${p.id}`,
      [
        { opacity: 0, transform: 'scale(0.92)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      t + 150,
      250,
    );
    animer(`etiquette-${p.id}`, REBOND_ETIQUETTE, t + 350, 260, REBOND);
    glisser(Math.max(2300, t + 610));
  });
}

/** Liste triée (mobile). */
export function scenarioListe(
  animer: Animer,
  triees: RelatedCompany[],
  mode: ModeLecture,
) {
  const entree = [
    { opacity: 0, transform: 'translateX(-10px)' },
    { opacity: 1, transform: 'translateX(0)' },
  ];

  let rangNonCitee = 0;
  triees.forEach((company) => {
    if (company.cited) {
      if (mode !== 'complet') return;
      animer(`ligne-${company.id}`, entree, 200, 280);
      animer(
        `etiquette-ligne-${company.id}`,
        REBOND_ETIQUETTE,
        350,
        260,
        REBOND,
      );
      return;
    }
    const debut = 900 + rangNonCitee * 250;
    rangNonCitee += 1;
    animer(`ligne-${company.id}`, entree, debut, 280);
    animer(
      `etiquette-ligne-${company.id}`,
      REBOND_ETIQUETTE,
      debut + 150,
      260,
      REBOND,
    );
  });
  animer('pied', FONDU, 1800, 300);
}
