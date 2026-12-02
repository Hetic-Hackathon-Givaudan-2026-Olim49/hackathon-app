export function formatDate(value: string | null) {
  if (!value) return 'date non précisée';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function displayUnknown(value: string) {
  return value === 'inconnu' ? 'non précisé' : value;
}

/** Date courte, sans l'année : « 12 nov. ». */
export function formatDateCourte(value: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value));
}

/** Texte comparable sans accents ni majuscules (recherche). */
export function normaliser(texte: string) {
  return texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}
