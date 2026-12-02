// Historique des opportunités retenues et notes de la commerciale, en localStorage.

import { useSyncExternalStore } from 'react';
import type { Fiche } from '../data/api';

export type Note = { id: string; texte: string; date: string };
export type Retenue = { fiche: Fiche; retainedAt: string; notes: Note[] };

// Même clé que le prototype Figma Make, pour garder un historique déjà saisi
const CLE = 'givaudan-match-history';
const abonnes = new Set<() => void>();
let cache: Retenue[] | null = null;

function lire(): Retenue[] {
  if (cache) return cache;
  try {
    const brut: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]');
    cache = Array.isArray(brut) ? (brut as Retenue[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function ecrire(items: Retenue[]) {
  cache = items;
  localStorage.setItem(CLE, JSON.stringify(items));
  abonnes.forEach((abonne) => abonne());
}

function abonner(abonne: () => void) {
  abonnes.add(abonne);
  return () => abonnes.delete(abonne);
}

/** Opportunités retenues, de la plus récente à la plus ancienne. */
export function useHistorique(): Retenue[] {
  return useSyncExternalStore(abonner, lire);
}

export function retenir(fiche: Fiche) {
  ecrire([
    { fiche, retainedAt: new Date().toISOString(), notes: [] },
    ...lire().filter((item) => item.fiche.id !== fiche.id),
  ]);
}

export function ajouterNote(ficheId: string, texte: string) {
  ecrire(
    lire().map((item) =>
      item.fiche.id === ficheId
        ? {
            ...item,
            notes: [
              ...item.notes,
              {
                id: crypto.randomUUID(),
                texte,
                date: new Date().toISOString(),
              },
            ],
          }
        : item,
    ),
  );
}
