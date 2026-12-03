// Seul point d'accès aux données pour les écrans.
// Source unique : l'API Data « Veille par impact », via le relais /api/veille de notre API.
// Aucune donnée statique : si l'API ne répond pas, les écrans affichent une erreur.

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

/** Pays (profils commerciaux) proposés sur l'écran d'accueil. */
export function getProfiles(): Promise<Profil[]> {
  return Promise.resolve([
    { code: 'FR', nom: 'France' },
    { code: 'DE', nom: 'Allemagne' },
    { code: 'ES', nom: 'Espagne' },
    { code: 'IT', nom: 'Italie' },
  ]);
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

/**
 * Avis du commercial sur une fiche (retenue = utile, écartée = pas utile).
 * Échoue en mode démonstration de l'API (409) : l'écran l'indique.
 */
export async function sendFeedback(
  ficheId: string,
  decision: Decision,
): Promise<void> {
  await envoyerAvis(ficheId, {
    utile: decision === 'retenue',
    profil_id: profilCourant,
  });
}

/** Signale que deux fiches (d'articles différents) décrivent le même événement. */
export async function reportDuplicate(
  ficheId: string,
  autreFicheId: string,
): Promise<void> {
  await signalerDoublon(ficheId, autreFicheId);
}

/** Analyse ponctuelle d'un article (jusqu'à quelques minutes). */
export async function analyzeArticle(url: string): Promise<ResultatAnalyse> {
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
