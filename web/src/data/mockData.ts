// Jeu de démonstration au format de l'API (type Fiche).
// Marques, médias et URL sont fictifs (domaines en .example).

export type Famille =
  | 'reglementation_sensorielle'
  | 'matieres_premieres_aromatiques'
  | 'tendances_gout_odorat'
  | 'mouvements_entreprises_ff';

export type TypeOpportunite =
  | 'reformulation'
  | 'lancement'
  | 'substitution_ingredient'
  | 'expansion_geographique';

export type Division = 'Taste & Wellbeing' | 'Fragrance & Beauty';
export type Confiance = 'élevé' | 'moyen' | 'spéculatif' | 'inconnu';

export type Fiche = {
  id: string;
  signal: { titre: string; media: string; date: string; url: string };
  famille: Famille;
  score_filtre: number;
  ce_que_ca_implique: string;
  faits: { enonce: string; citation: string; source_url: string }[];
  chaine_impact: {
    fait: string;
    consequence: string;
    impact_sensoriel: string;
  }[];
  entreprise: {
    nom: string;
    raison: string;
    source: string;
    categories: string[];
    pays: string[];
  };
  opportunite: {
    type_opportunite: TypeOpportunite;
    division_givaudan: Division;
    hypothese: string;
    fenetre_action: string;
  };
  confiance: Confiance;
  sources: { type: string; libelle: string; url: string }[];
  groupe: null | {
    nb_articles: number;
    sources: { libelle: string; url: string }[];
  };
  citee: boolean;
  /** Score de rattachement entreprise ↔ actualité (jamais affiché). Démo : valeurs à confirmer par l’équipe Data/IA. */
  score_rattachement?: number;
};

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

const allergenes = {
  signal: {
    titre:
      'L’UE impose l’étiquetage de 82 allergènes de parfum dans les cosmétiques',
    media: 'cosmeto-hebdo.example',
    date: '2026-11-12',
    url: 'https://cosmeto-hebdo.example/allergenes',
  },
  famille: 'reglementation_sensorielle' as const,
  score_filtre: 0.82,
  ce_que_ca_implique:
    'Les marques de cosmétiques parfumés vont devoir revoir l’étiquetage de leurs nouveaux produits, et certaines chercheront à réduire le nombre d’allergènes à déclarer.',
  faits: [
    {
      enonce:
        'Le règlement européen 2023/1545 étend l’étiquetage obligatoire des allergènes de parfum de 26 à environ 82 substances.',
      citation: 'le nombre d’allergènes à déclarer passe à environ 82',
      source_url: 'https://cosmeto-hebdo.example/allergenes',
    },
    {
      enonce:
        'Les nouveaux produits doivent s’y conformer depuis le 31 juillet 2026, les produits déjà sur le marché d’ici 2028.',
      citation: 'une période de transition jusqu’en 2028',
      source_url: 'https://cosmeto-hebdo.example/allergenes',
    },
  ],
  groupe: {
    nb_articles: 2,
    sources: [
      {
        libelle: 'Le point réglementaire européen',
        url: 'https://reglement.example/2023-1545',
      },
      {
        libelle: 'Le calendrier pour les marques',
        url: 'https://beaute.example/calendrier',
      },
    ],
  },
};

export const mockData: Fiche[] = [
  {
    ...allergenes,
    id: 'allergenes-ue--clairsoin',
    score_rattachement: 4.3,
    chaine_impact: [
      {
        fait: '82 allergènes à déclarer',
        consequence: 'Revoir l’étiquetage des nouveaux soins parfumés',
        impact_sensoriel:
          'Parfums à reformuler pour réduire les allergènes déclarés',
      },
    ],
    entreprise: {
      nom: 'Clairsoin',
      raison: 'Catégorie soin parfumé commune ; pays FR commun.',
      source: 'https://entreprises.example/clairsoin',
      categories: ['soin_visage'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'reformulation',
      division_givaudan: 'Fragrance & Beauty',
      hypothese:
        'Proposer des parfums reformulés qui limitent les allergènes à déclarer sur les nouveaux soins.',
      fenetre_action: 'avant les lancements de 2027',
    },
    confiance: 'moyen',
    sources: [
      {
        type: 'article',
        libelle: 'Cosmeto Hebdo · 12 nov. 2026',
        url: allergenes.signal.url,
      },
      {
        type: 'base_publique',
        libelle: 'Base publique · Clairsoin',
        url: 'https://entreprises.example/clairsoin',
      },
    ],
    citee: false,
  },
  {
    ...allergenes,
    id: 'allergenes-ue--nuance-botanique',
    score_rattachement: 2.2,
    chaine_impact: [
      {
        fait: 'Les huiles essentielles contiennent plusieurs allergènes listés',
        consequence:
          'Étiquettes plus chargées sur des produits vendus comme naturels',
        impact_sensoriel: 'Besoin de parfums naturels à moins d’allergènes',
      },
    ],
    entreprise: {
      nom: 'Nuance Botanique',
      raison: 'Catégorie déodorants commune ; pays FR commun.',
      source: 'https://entreprises.example/nuance-botanique',
      categories: ['deodorants_naturels'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'substitution_ingredient',
      division_givaudan: 'Fragrance & Beauty',
      hypothese:
        'Proposer des alternatives naturelles qui réduisent les allergènes à déclarer.',
      fenetre_action: '0 à 6 mois',
    },
    confiance: 'moyen',
    sources: [
      {
        type: 'article',
        libelle: 'Cosmeto Hebdo · 12 nov. 2026',
        url: allergenes.signal.url,
      },
      {
        type: 'base_publique',
        libelle: 'Base publique · Nuance Botanique',
        url: 'https://entreprises.example/nuance-botanique',
      },
    ],
    citee: false,
  },
  {
    ...allergenes,
    id: 'allergenes-ue--brume-sel',
    score_rattachement: 3.1,
    chaine_impact: [
      {
        fait: 'Chaque nouveau produit doit respecter la règle',
        consequence: 'Chaque édition saisonnière est concernée',
        impact_sensoriel:
          'Parfums des prochaines éditions à concevoir selon la nouvelle liste',
      },
    ],
    entreprise: {
      nom: 'Brume & Sel',
      raison: 'Catégorie hygiène corporelle commune ; pays FR commun.',
      source: 'https://entreprises.example/brume-sel',
      categories: ['gels_douche'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'lancement',
      division_givaudan: 'Fragrance & Beauty',
      hypothese:
        'Concevoir les parfums des prochaines éditions directement conformes à la nouvelle liste.',
      fenetre_action: 'avant la prochaine édition saisonnière',
    },
    confiance: 'élevé',
    sources: [
      {
        type: 'article',
        libelle: 'Cosmeto Hebdo · 12 nov. 2026',
        url: allergenes.signal.url,
      },
      {
        type: 'base_publique',
        libelle: 'Base publique · Brume & Sel',
        url: 'https://entreprises.example/brume-sel',
      },
    ],
    citee: false,
  },
  {
    ...allergenes,
    id: 'allergenes-ue--maison-ilea',
    score_rattachement: 2.8,
    chaine_impact: [
      {
        fait: 'Les parfums de niche contiennent souvent de nombreux allergènes',
        consequence: 'Étiquetage à revoir pour les prochains lancements',
        impact_sensoriel: 'Compositions à ajuster selon la nouvelle liste',
      },
      {
        fait: 'Maison Iléa prépare deux collections',
        consequence: 'Le calendrier de composition est déjà engagé',
        impact_sensoriel: 'Prioriser les formules les plus exposées',
      },
    ],
    entreprise: {
      nom: 'Maison Iléa',
      raison:
        'Citée dans l’article ; catégorie parfumerie fine ; pays FR commun.',
      source: 'https://entreprises.example/maison-ilea',
      categories: ['parfumerie_fine'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'reformulation',
      division_givaudan: 'Fragrance & Beauty',
      hypothese:
        'Accompagner les prochains lancements avec des compositions adaptées.',
      fenetre_action: 'inconnu',
    },
    confiance: 'spéculatif',
    sources: [
      {
        type: 'article',
        libelle: 'Cosmeto Hebdo · 12 nov. 2026',
        url: allergenes.signal.url,
      },
      {
        type: 'base_publique',
        libelle: 'Base publique · Maison Iléa',
        url: 'https://entreprises.example/maison-ilea',
      },
    ],
    citee: true,
  },
  {
    id: 'vanille-madagascar--atelier-givre',
    score_rattachement: 3.9,
    signal: {
      titre:
        'Mauvaise récolte à Madagascar : le prix de la vanille naturelle s’envole',
      media: 'agri-marches.example',
      date: '2026-11-10',
      url: 'https://agri-marches.example/vanille',
    },
    famille: 'matieres_premieres_aromatiques',
    score_filtre: 0.74,
    ce_que_ca_implique:
      'La hausse du coût de la vanille naturelle fragilise les recettes à forte teneur.',
    faits: [
      {
        enonce: 'La récolte est annoncée en recul.',
        citation: 'inconnu',
        source_url: 'https://agri-marches.example/vanille',
      },
    ],
    chaine_impact: [
      {
        fait: 'Récolte en recul',
        consequence: 'Coût recette en hausse',
        impact_sensoriel: 'Profil vanillé à préserver',
      },
    ],
    entreprise: {
      nom: 'Atelier Givre',
      raison: 'Utilise la vanille dans ses desserts.',
      source: 'https://entreprises.example/givre',
      categories: ['desserts'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'substitution_ingredient',
      division_givaudan: 'Taste & Wellbeing',
      hypothese:
        'Tester une solution aromatique qui stabilise le profil vanillé.',
      fenetre_action: '0 à 3 mois',
    },
    confiance: 'élevé',
    sources: [
      {
        type: 'article',
        libelle: 'Agri Marchés · 10 nov. 2026',
        url: 'https://agri-marches.example/vanille',
      },
    ],
    groupe: null,
    citee: false,
  },
  {
    id: 'vanille-madagascar--douce-manufacture',
    score_rattachement: 2.7,
    signal: {
      titre:
        'Mauvaise récolte à Madagascar : le prix de la vanille naturelle s’envole',
      media: 'agri-marches.example',
      date: '2026-11-10',
      url: 'https://agri-marches.example/vanille',
    },
    famille: 'matieres_premieres_aromatiques',
    score_filtre: 0.74,
    ce_que_ca_implique:
      'La hausse du coût de la vanille naturelle fragilise les recettes à forte teneur.',
    faits: [
      {
        enonce: 'Les prix progressent après une récolte faible.',
        citation: 'les cours repartent à la hausse',
        source_url: 'https://agri-marches.example/vanille',
      },
    ],
    chaine_impact: [
      {
        fait: 'Prix volatil',
        consequence: 'Marge sous pression',
        impact_sensoriel: 'Signature vanille menacée',
      },
    ],
    entreprise: {
      nom: 'Douce Manufacture',
      raison: 'Gamme de biscuits vanillés en France.',
      source: 'https://entreprises.example/douce',
      categories: ['desserts'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'reformulation',
      division_givaudan: 'Taste & Wellbeing',
      hypothese: 'Reformuler sans perdre la rondeur vanillée distinctive.',
      fenetre_action: 'prochain cycle d’achats',
    },
    confiance: 'moyen',
    sources: [
      {
        type: 'article',
        libelle: 'Agri Marchés · 10 nov. 2026',
        url: 'https://agri-marches.example/vanille',
      },
    ],
    groupe: null,
    citee: false,
  },
  {
    id: 'boissons-peu-sucrees--source-claire',
    score_rattachement: 3.5,
    signal: {
      titre: 'Les boissons peu sucrées gagnent du terrain en Europe',
      media: 'boissons-info.example',
      date: '2026-11-06',
      url: 'https://boissons-info.example/peu-sucre',
    },
    famille: 'tendances_gout_odorat',
    score_filtre: 0.61,
    ce_que_ca_implique:
      'La baisse du sucre déplace l’équilibre aromatique et l’attente de rondeur.',
    faits: [
      {
        enonce: 'Les lancements à teneur réduite en sucre progressent.',
        citation: 'une croissance soutenue en Europe',
        source_url: 'https://boissons-info.example/peu-sucre',
      },
    ],
    chaine_impact: [
      {
        fait: 'Moins de sucre',
        consequence: 'Amertume plus perceptible',
        impact_sensoriel: 'Rééquilibrage du goût',
      },
    ],
    entreprise: {
      nom: 'Source Claire',
      raison: 'Portefeuille de boissons adultes en France.',
      source: 'https://entreprises.example/source-claire',
      categories: ['boissons'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'lancement',
      division_givaudan: 'Taste & Wellbeing',
      hypothese: 'Créer une gamme peu sucrée au profil rond et adulte.',
      fenetre_action: '6 à 12 mois',
    },
    confiance: 'moyen',
    sources: [
      {
        type: 'article',
        libelle: 'Boissons Info · 6 nov. 2026',
        url: 'https://boissons-info.example/peu-sucre',
      },
    ],
    groupe: null,
    citee: false,
  },
  {
    id: 'rachat-soins-naturels--brume-sel',
    score_rattachement: 4,
    signal: {
      titre: 'Un groupe européen rachète une marque de soins naturels',
      media: 'fusions-beaute.example',
      date: '2026-11-03',
      url: 'https://fusions-beaute.example/rachat',
    },
    famille: 'mouvements_entreprises_ff',
    score_filtre: 0.58,
    ce_que_ca_implique:
      'Le rachat peut accélérer l’extension de la marque sur de nouveaux marchés.',
    faits: [
      {
        enonce: 'L’acquéreur annonce une distribution européenne.',
        citation: 'déployer la marque dans trois nouveaux pays',
        source_url: 'https://fusions-beaute.example/rachat',
      },
    ],
    chaine_impact: [
      {
        fait: 'Nouvelle distribution',
        consequence: 'Adaptation des gammes',
        impact_sensoriel: 'Codes olfactifs à localiser',
      },
    ],
    entreprise: {
      nom: 'Brume & Sel',
      raison: 'Positionnement naturel comparable et présence française.',
      source: 'https://entreprises.example/brume-sel',
      categories: ['soins_naturels'],
      pays: ['FR'],
    },
    opportunite: {
      type_opportunite: 'expansion_geographique',
      division_givaudan: 'Fragrance & Beauty',
      hypothese:
        'Anticiper une expansion avec des signatures adaptées aux marchés voisins.',
      fenetre_action: 'inconnu',
    },
    confiance: 'inconnu',
    sources: [
      {
        type: 'article',
        libelle: 'Fusions Beauté · 3 nov. 2026',
        url: 'https://fusions-beaute.example/rachat',
      },
    ],
    groupe: null,
    citee: false,
  },
];
