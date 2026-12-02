// Client de l'API Data « Veille par impact », via le relais /api/veille de notre API.
// Voir docs : API.md de l'équipe Data (version 2.0.0).

import { normaliser } from '../format';
import type { Fiche } from './types';

const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/veille`;

export class ErreurVeille extends Error {
  constructor(
    readonly statut: number,
    message: string,
  ) {
    super(message);
  }
}

async function appeler<T>(
  chemin: string,
  options: { methode?: string; corps?: unknown } = {},
): Promise<T> {
  const reponse = await fetch(`${BASE}${chemin}`, {
    method: options.methode ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    body:
      options.corps === undefined ? undefined : JSON.stringify(options.corps),
  });
  if (!reponse.ok) {
    const erreur = (await reponse.json().catch(() => null)) as {
      detail?: unknown;
    } | null;
    const detail =
      typeof erreur?.detail === 'string' ? erreur.detail : reponse.statusText;
    throw new ErreurVeille(reponse.status, detail);
  }
  return reponse.status === 204
    ? (undefined as T)
    : ((await reponse.json()) as T);
}

// ---- Profils de ciblage ----

export type ProfilCiblage = {
  id: string;
  nom: string;
  familles: string[];
  types_opportunite: string[];
  divisions: string[];
  actif: boolean;
};

export type ProfilCiblageEntree = Omit<ProfilCiblage, 'id'>;

export const creerProfil = (profil: ProfilCiblageEntree) =>
  appeler<ProfilCiblage>('/profiles', { methode: 'POST', corps: profil });

export const remplacerProfil = (id: string, profil: ProfilCiblageEntree) =>
  appeler<ProfilCiblage>(`/profiles/${encodeURIComponent(id)}`, {
    methode: 'PUT',
    corps: profil,
  });

// ---- Rapport ----

type FicheApi = Omit<Fiche, 'citee' | 'score_rattachement'> & {
  entreprise: Fiche['entreprise'] & { score?: number };
  citee?: boolean;
};

export type ReponseRapport = {
  mode: 'live' | 'demo' | 'dummy';
  articles_en_attente: number;
  fiches: FicheApi[];
};

export const lireRapport = (profilId: string) =>
  appeler<ReponseRapport>(
    `/report?${new URLSearchParams({ profil_id: profilId, limite: '500' })}`,
  );

/**
 * « Non citée » : l'API ne le fournit pas encore. L'entreprise est citée si son nom
 * apparaît, en mot entier, dans le titre de l'actualité ou dans les faits (sans
 * accents ni majuscules). Limite : un nom courant (ex. « Mars ») peut être trouvé à tort.
 */
function estCitee(fiche: FicheApi): boolean {
  const nom = normaliser(fiche.entreprise.nom).trim();
  if (!nom) return false;
  const echappe = nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Nom entouré d'autre chose qu'une lettre ou un chiffre (mot entier)
  const motif = new RegExp(
    `(^|[^\\p{L}\\p{N}])${echappe}($|[^\\p{L}\\p{N}])`,
    'u',
  );
  const textes = [
    fiche.signal.titre,
    ...fiche.faits.flatMap((fait) => [fait.enonce, fait.citation]),
  ];
  return textes.some((texte) => motif.test(normaliser(texte ?? '')));
}

export function versFiche(fiche: FicheApi): Fiche {
  return {
    ...fiche,
    citee: fiche.citee ?? estCitee(fiche),
    score_rattachement: fiche.entreprise.score,
  };
}

// ---- Avis, doublons, analyse ----

export const envoyerAvis = (
  ficheId: string,
  avis: { utile: boolean; profil_id?: string },
) =>
  appeler<unknown>(`/opportunities/${encodeURIComponent(ficheId)}/feedback`, {
    methode: 'POST',
    corps: avis,
  });

export const signalerDoublon = (ficheId: string, autreFicheId: string) =>
  appeler<{ cle: string }>(
    `/opportunities/${encodeURIComponent(ficheId)}/doublon`,
    { methode: 'POST', corps: { fiche_id: autreFicheId } },
  );

export type ReponseAnalyse = {
  actualite: { id: string };
  filtre: { retenue: boolean; visee?: boolean };
  fiches: FicheApi[];
};

export const analyser = (url: string) =>
  appeler<ReponseAnalyse>('/analyze', { methode: 'POST', corps: { url } });
