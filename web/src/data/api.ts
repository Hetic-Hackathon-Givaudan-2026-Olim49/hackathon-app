// Seul point d'accès aux données pour les écrans.
// Deux sources, choisies au build par VITE_DONNEES :
// - « demo » (défaut) : jeu de démonstration (mockData.ts), aucun appel réseau ;
// - « api » : API Data « Veille par impact », via le relais /api/veille de notre API.

import { mockData } from './mockData';
import type { Division, Famille, Fiche, TypeOpportunite } from './types';
import {
  analyser,
  creerProfil,
  envoyerAvis,
  ErreurVeille,
  lireRapport,
  remplacerProfil,
  signalerDoublon,
  versFiche,
  type ProfilCiblageEntree,
} from './veille';

export const SOURCE_DONNEES: 'api' | 'demo' =
  import.meta.env.VITE_DONNEES === 'api' ? 'api' : 'demo';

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
  mode: 'live' | 'demo' | 'dummy';
  fiches: Fiche[];
  /** Actualités encore en cours d'analyse. */
  enAttente: number;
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

// ---- Profil de ciblage côté API ----

// Le profil ne contient aucune donnée personnelle : c'est un ciblage métier
const CLE_PROFIL = 'gm:profil-api';
const NOM_PROFIL = 'Givaudan Match';

const ciblageVide = (ciblage: Ciblage) =>
  ciblage.familles.length + ciblage.types.length + ciblage.divisions.length ===
  0;

function profilMemorise(): { id: string; signature: string } | null {
  try {
    return JSON.parse(localStorage.getItem(CLE_PROFIL) ?? 'null') as {
      id: string;
      signature: string;
    } | null;
  } catch {
    return null;
  }
}

/** Identifiant du profil API qui correspond au ciblage (« tout » s'il est vide). */
async function profilPour(ciblage: Ciblage): Promise<string> {
  if (ciblageVide(ciblage)) return 'tout';

  const entree: ProfilCiblageEntree = {
    nom: NOM_PROFIL,
    familles: ciblage.familles,
    types_opportunite: ciblage.types,
    divisions: ciblage.divisions,
    actif: true,
  };
  const signature = JSON.stringify(entree);
  const memorise = profilMemorise();
  if (memorise?.signature === signature) return memorise.id;

  let id: string;
  try {
    if (!memorise) throw new ErreurVeille(404, 'Aucun profil mémorisé');
    id = (await remplacerProfil(memorise.id, entree)).id;
  } catch (erreur) {
    // Profil inconnu de l'API (supprimé, autre base) : on en crée un
    if (!(erreur instanceof ErreurVeille) || erreur.statut !== 404)
      throw erreur;
    id = (await creerProfil(entree)).id;
  }
  localStorage.setItem(CLE_PROFIL, JSON.stringify({ id, signature }));
  return id;
}

let profilCourant: string | undefined;

/** Fiches d'opportunité pour un pays et un ciblage (un ciblage vide = tout). */
export async function getReport(
  pays: CodePays,
  ciblage: Ciblage,
): Promise<Rapport> {
  if (SOURCE_DONNEES === 'api') {
    profilCourant = await profilPour(ciblage);
    const rapport = await lireRapport(profilCourant);
    // L'API filtre par ciblage ; le pays reste filtré ici (absent du profil).
    // Une entreprise sans pays connu reste affichée plutôt que masquée.
    const fiches = rapport.fiches
      .map(versFiche)
      .filter(
        ({ entreprise }) =>
          entreprise.pays.length === 0 || entreprise.pays.includes(pays),
      );
    return {
      mode: rapport.mode,
      fiches,
      enAttente: rapport.articles_en_attente,
    };
  }

  const fiches = mockData.filter((fiche) => {
    const dansPays = fiche.entreprise.pays.includes(pays);
    const dansFamille =
      ciblage.familles.length === 0 ||
      (fiche.famille !== null && ciblage.familles.includes(fiche.famille));
    const dansType =
      ciblage.types.length === 0 ||
      ciblage.types.some((type) => type === fiche.opportunite.type_opportunite);
    const dansDivision =
      ciblage.divisions.length === 0 ||
      ciblage.divisions.some(
        (division) => division === fiche.opportunite.division_givaudan,
      );
    return dansPays && dansFamille && dansType && dansDivision;
  });

  // Comme le prototype : deux nouvelles simulées en cours d'analyse
  return attendre({ mode: 'demo', fiches, enAttente: 2 });
}

/**
 * Avis du commercial sur une fiche (retenue = utile, écartée = pas utile).
 * Échoue en mode démonstration de l'API (409) : l'écran l'indique.
 */
export async function sendFeedback(
  ficheId: string,
  decision: Decision,
): Promise<void> {
  if (SOURCE_DONNEES === 'api') {
    await envoyerAvis(ficheId, {
      utile: decision === 'retenue',
      profil_id: profilCourant,
    });
    return;
  }
  console.info('[démo] sendFeedback', ficheId, decision);
  return attendre(undefined, 0);
}

/** Signale que deux fiches (d'articles différents) décrivent le même événement. */
export async function reportDuplicate(
  ficheId: string,
  autreFicheId: string,
): Promise<void> {
  if (SOURCE_DONNEES === 'api') {
    await signalerDoublon(ficheId, autreFicheId);
    return;
  }
  console.info('[démo] reportDuplicate', ficheId, autreFicheId);
  return attendre(undefined, 0);
}

/**
 * Analyse ponctuelle d'un article.
 * `issueSimulee` ne sert qu'au jeu de démonstration : il choisit le résultat renvoyé.
 */
export async function analyzeArticle(
  url: string,
  issueSimulee: ResultatAnalyse['statut'] = 'cree',
): Promise<ResultatAnalyse> {
  if (SOURCE_DONNEES === 'api') {
    try {
      const reponse = await analyser(url);
      const retenue =
        reponse.filtre.retenue &&
        reponse.filtre.visee !== false &&
        reponse.fiches.length > 0;
      return retenue
        ? { statut: 'cree', actualiteId: reponse.actualite.id }
        : { statut: 'hors_ciblage' };
    } catch {
      // 502 (page, LLM ou embeddings indisponibles), 404, 422
      return { statut: 'inaccessible' };
    }
  }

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

export {
  labels,
  libelleDivision,
  libelleFamille,
  libelleType,
} from './libelles';
export type {
  Confiance,
  Division,
  Famille,
  Fiche,
  TypeOpportunite,
} from './types';
