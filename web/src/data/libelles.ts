// Libellés d'affichage des codes de l'API. Indépendants des données de démonstration.

import type { Division, Famille, Fiche, TypeOpportunite } from './types';

export const labels = {
  familles: {
    reglementation_sensorielle: 'Réglementation sensorielle',
    matieres_premieres_aromatiques: 'Matières premières aromatiques',
    tendances_gout_odorat: 'Tendances goût & odorat',
    mouvements_entreprises_ff: 'Mouvements d’entreprises F&F',
  } satisfies Record<Famille, string>,
  types: {
    reformulation: 'Reformulation',
    lancement: 'Lancement',
    substitution_ingredient: 'Substitution d’ingrédient',
    expansion_geographique: 'Expansion géographique',
  } satisfies Record<TypeOpportunite, string>,
  divisions: {
    'Taste & Wellbeing': 'Taste & Wellbeing',
    'Fragrance & Beauty': 'Fragrance & Beauty',
  } satisfies Record<Division, string>,
  pays: { FR: 'France', DE: 'Allemagne', ES: 'Espagne', IT: 'Italie' },
  categories: {
    soin_visage: 'Soin du visage',
    deodorants_naturels: 'Déodorants naturels',
    gels_douche: 'Gels douche',
    parfumerie_fine: 'Parfumerie fine',
    desserts: 'Desserts',
    boissons: 'Boissons',
    soins_naturels: 'Soins naturels',
    parfums_interieur: 'Parfums d’intérieur',
  },
} as const;

// L'API renvoie « inconnu » (ou null) quand une valeur n'est pas établie

export function libelleFamille(famille: Fiche['famille']) {
  return famille ? labels.familles[famille] : 'Thème non précisé';
}

export function libelleType(type: Fiche['opportunite']['type_opportunite']) {
  return type === 'inconnu' ? 'Type non précisé' : labels.types[type];
}

export function libelleDivision(
  division: Fiche['opportunite']['division_givaudan'],
) {
  return division === 'inconnu' ? 'Division non précisée' : division;
}
