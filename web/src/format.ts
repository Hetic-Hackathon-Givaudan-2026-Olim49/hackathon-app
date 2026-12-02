export function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function displayUnknown(value: string) {
  return value === 'inconnu' ? 'non précisé' : value;
}
