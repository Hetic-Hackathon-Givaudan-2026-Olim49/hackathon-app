// Format des données renvoyées par l'API (fiche d'opportunité).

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
  signal: { titre: string; media: string; date: string | null; url: string };
  /** null : famille non retenue par le filtre. */
  famille: Famille | null;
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
    type_opportunite: TypeOpportunite | 'inconnu';
    division_givaudan: Division | 'inconnu';
    hypothese: string;
    fenetre_action: string;
  };
  confiance: Confiance;
  sources: { type: string; libelle: string; url: string }[];
  groupe: null | {
    nb_articles: number;
    sources: { libelle: string; url: string }[];
  };
  /** Absent de l'API : calculé côté front (nom de l'entreprise dans l'article). */
  citee: boolean;
  /** Score de rattachement entreprise ↔ actualité (jamais affiché). Démo : valeurs à confirmer par l’équipe Data/IA. */
  score_rattachement?: number;
};
