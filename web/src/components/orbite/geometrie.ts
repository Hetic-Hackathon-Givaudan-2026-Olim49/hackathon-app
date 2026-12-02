// Géométrie et textes du schéma des entreprises rapprochées.
// Fonctions pures, sans React ni DOM.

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

export type Vue = 'article' | 'revele';

export type Placement = RelatedCompany & {
  anneau: number;
  rayon: number;
  angle: number;
  x: number;
  y: number;
  aDroite: boolean;
  /** Début de l’apparition pendant le balayage (entreprises non citées). */
  apparition: number;
};

export const LARGEUR = 920;
export const HAUTEUR = 540;
export const CX = 460;
export const CY = 270;
export const ANNEAUX = [100, 165, 230];
/** Rayon commun des entreprises pendant les temps 1 et 2. */
export const R0 = 200;
export const MAX_ENTREPRISES = 8;
export const SEUIL_COMPACT = 6;
export const SEUILS_DEFAUT: OrbitThresholds = { inner: 3.8, middle: 2.6 };

const ANGLES: Record<number, number[]> = {
  1: [-30],
  4: [-30, 155, -140, 35],
  8: [-25, 155, 25, -155, -75, 105, -110, 65],
};

/** Anneau d’une entreprise : 0 = intérieur, 1 = milieu, 2 = extérieur. */
export function anneauDe(score: number, seuils: OrbitThresholds): number {
  if (score >= seuils.inner) return 0;
  if (score >= seuils.middle) return 1;
  return 2;
}

function anglesPour(n: number): number[] {
  return ANGLES[n] ?? Array.from({ length: n }, (_, i) => -90 + (i * 360) / n);
}

export function trierParScore(companies: RelatedCompany[]): RelatedCompany[] {
  return [...companies].sort((a, b) => b.score - a.score);
}

/** Place des entreprises déjà triées par score décroissant. */
export function placer(
  companies: RelatedCompany[],
  seuils: OrbitThresholds,
): Placement[] {
  const angles = anglesPour(companies.length);
  return companies.map((company, rang) => {
    const anneau = anneauDe(company.score, seuils);
    const rayon = ANNEAUX[anneau];
    const angle = angles[rang];
    const rad = (angle * Math.PI) / 180;
    const tour = (((angle + 90) % 360) + 360) % 360;
    return {
      ...company,
      anneau,
      rayon,
      angle,
      x: CX + rayon * Math.cos(rad),
      y: CY + rayon * Math.sin(rad),
      aDroite: Math.cos(rad) >= 0,
      apparition: 800 + (tour / 360) * 1200,
    };
  });
}

export function pluriel(n: number, singulier: string, plurielTexte: string) {
  return `${n} ${n > 1 ? plurielTexte : singulier}`;
}

export function phrase(vue: Vue, companies: RelatedCompany[]): string {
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

export function legendes(companies: RelatedCompany[]) {
  const nbCitees = companies.filter((c) => c.cited).length;
  const nbNonCitees = companies.length - nbCitees;
  return {
    citee:
      nbCitees === 0
        ? 'Cité par l’article : aucune entreprise'
        : `Cité par l’article : ${pluriel(nbCitees, 'entreprise', 'entreprises')}`,
    revelee: `Révélé par Givaudan Match : ${pluriel(
      nbNonCitees,
      'entreprise non citée',
      'entreprises non citées',
    )}`,
  };
}

export function libelleAria(company: RelatedCompany) {
  const raison = company.reason.replace(/\.$/, '');
  return `${company.name}, ${company.cited ? 'citée' : 'non citée'} : ${raison}. Ouvrir son ticket.`;
}
