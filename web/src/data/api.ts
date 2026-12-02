// Seul point d'accès aux données pour les écrans.
// Pour l'instant, chaque fonction renvoie le jeu de démonstration (mockData.ts).
// Le branchement sur l'API consistera à remplacer le contenu de ces fonctions,
// sans toucher aux écrans.

import { mockData } from './mockData';
import type { Division, Famille, Fiche, TypeOpportunite } from './types';

export type CodePays = 'FR' | 'DE' | 'ES' | 'IT';

export type Profil = {
  code: CodePays;
  nom: string;
};

export type Ciblage = {
  familles: Famille[];
  types: TypeOpportunite[];
  divisions: Division[];
};

export type Rapport = {
  mode: 'demo';
  fiches: Fiche[];
};

export type Decision = 'retenue' | 'ecartee';

export type ResultatAnalyse =
  | { statut: 'cree'; actualiteId: string }
  | { statut: 'hors_ciblage' }
  | { statut: 'inaccessible' };

// Délai simulé, pour que les écrans gèrent déjà le chargement
const LATENCE_MS = 450;

function attendre<T>(valeur: T, delai = LATENCE_MS): Promise<T> {
  return new Promise((resolve) =>
    window.setTimeout(() => resolve(valeur), delai),
  );
}

/** Pays (profils commerciaux) proposés sur l'écran d'accueil. */
export function getProfiles(): Promise<Profil[]> {
  return attendre(
    [
      { code: 'FR', nom: 'France' },
      { code: 'DE', nom: 'Allemagne' },
      { code: 'ES', nom: 'Espagne' },
      { code: 'IT', nom: 'Italie' },
    ],
    0,
  );
}

/** Fiches d'opportunité pour un pays et un ciblage (un ciblage vide = tout). */
export function getReport(pays: CodePays, ciblage: Ciblage): Promise<Rapport> {
  const fiches = mockData.filter((fiche) => {
    const dansPays = fiche.entreprise.pays.includes(pays);
    const dansFamille =
      ciblage.familles.length === 0 || ciblage.familles.includes(fiche.famille);
    const dansType =
      ciblage.types.length === 0 ||
      ciblage.types.includes(fiche.opportunite.type_opportunite);
    const dansDivision =
      ciblage.divisions.length === 0 ||
      ciblage.divisions.includes(fiche.opportunite.division_givaudan);
    return dansPays && dansFamille && dansType && dansDivision;
  });

  return attendre({ mode: 'demo', fiches });
}

/** Retour de la commerciale sur une fiche (retenue ou écartée). */
export function sendFeedback(
  ficheId: string,
  decision: Decision,
): Promise<void> {
  console.info('[démo] sendFeedback', ficheId, decision);
  return attendre(undefined, 0);
}

/** Signale qu'une fiche fait doublon. */
export function reportDuplicate(ficheId: string): Promise<void> {
  console.info('[démo] reportDuplicate', ficheId);
  return attendre(undefined, 0);
}

/**
 * Analyse ponctuelle d'un article.
 * `issueSimulee` n'existe que pour la démonstration : il choisit le résultat renvoyé.
 */
export function analyzeArticle(
  url: string,
  issueSimulee: ResultatAnalyse['statut'] = 'cree',
): Promise<ResultatAnalyse> {
  console.info('[démo] analyzeArticle', url);

  if (issueSimulee === 'cree') {
    return attendre(
      { statut: 'cree', actualiteId: actualiteId(mockData[0]) },
      4000,
    );
  }

  return attendre({ statut: issueSimulee }, 4000);
}

/** Identifiant de l'entreprise d'une fiche : partie après « -- » dans l'id. */
export function entrepriseId(fiche: Fiche): string {
  return fiche.id.split('--')[1] ?? fiche.id;
}

/** Identifiant de l'actualité d'une fiche : partie avant « -- » dans l'id. */
export function actualiteId(fiche: Fiche): string {
  return fiche.id.split('--')[0];
}

export { labels } from './libelles';
export type {
  Confiance,
  Division,
  Famille,
  Fiche,
  TypeOpportunite,
} from './types';
