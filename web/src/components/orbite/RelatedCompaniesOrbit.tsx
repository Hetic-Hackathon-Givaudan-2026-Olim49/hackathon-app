// Section « Entreprises rapprochées de l’actualité » de la page Rapport.
// Variante A « Révélation + Orbites fixes » : animation en 3 temps à la première
// ouverture, puis un état final immobile et interactif.
//
// Organisation du dossier :
// - geometrie.ts : placement sur les anneaux et textes (fonctions pures) ;
// - scenarios.ts : ce qui s’anime et quand ;
// - useRevelation.ts : lecture des animations et mémorisation « déjà vue » ;
// - OrbiteSchema.tsx / OrbiteListe.tsx : rendu ordinateur / mobile.

import {
  useMediaQuery,
  usePrefersReducedMotion,
} from '../../hooks/useMediaQuery';
import { ControleVue, PiedOrbite } from './elements';
import {
  legendes,
  MAX_ENTREPRISES,
  phrase,
  placer,
  pluriel,
  SEUIL_COMPACT,
  SEUILS_DEFAUT,
  trierParScore,
  type OrbitThresholds,
  type RelatedCompany,
} from './geometrie';
import { OrbiteListe } from './OrbiteListe';
import { OrbiteSchema } from './OrbiteSchema';
import { scenarioListe, scenarioSchema } from './scenarios';
import { useRevelation } from './useRevelation';

export type { OrbitThresholds, RelatedCompany } from './geometrie';

const TITRE = 'Entreprises rapprochées de l’actualité';

export function RelatedCompaniesOrbit({
  reportId,
  signalLabel,
  companies,
  onCompanySelect,
  onShowAll,
  thresholds = SEUILS_DEFAUT,
  skipReveal = false,
}: {
  reportId: string;
  signalLabel: string;
  companies: RelatedCompany[];
  onCompanySelect?: (companyId: string) => void;
  /** Lien « + N autres entreprises » (au-delà de 8). */
  onShowAll?: () => void;
  thresholds?: OrbitThresholds;
  /** Affiche directement l’état final (ex. ouverture sur un #ticket-…). */
  skipReveal?: boolean;
}) {
  const reduit = usePrefersReducedMotion();
  const mobile = useMediaQuery('(max-width: 699px)');

  const triees = trierParScore(companies);
  const affichees = triees.slice(0, MAX_ENTREPRISES);
  const placements = placer(affichees, thresholds);
  const autres = triees.length - affichees.length;

  const { vue, ref, choisirVue, revoir } = useRevelation({
    reportId,
    skipReveal,
    reduit,
    jouer: (animer, mode) =>
      mobile
        ? scenarioListe(animer, triees, mode)
        : scenarioSchema(animer, placements, mode),
  });

  if (companies.length === 0) return null;

  const selectionner = (companyId: string) => onCompanySelect?.(companyId);
  const pied = (
    <PiedOrbite
      phrase={phrase(vue, companies)}
      autres={
        autres > 0
          ? `+ ${pluriel(autres, 'autre entreprise', 'autres entreprises')}`
          : undefined
      }
      echelle={!mobile}
      onShowAll={onShowAll}
      onRevoir={revoir}
      refPied={ref('pied')}
    />
  );

  if (mobile) {
    return (
      <section className="orbit-section is-mobile">
        <h2 className="orbit-title">{TITRE}</h2>
        <ControleVue vue={vue} onChange={choisirVue} />
        <div className="orbit-signal">
          <span className="orbit-signal-dot" aria-hidden="true" />
          <div>
            <span className="orbit-signal-kicker">Signal détecté</span>
            <strong>{signalLabel}</strong>
          </div>
        </div>
        <div className="orbit-panel">
          <OrbiteListe
            companies={
              vue === 'article' ? triees.filter((c) => c.cited) : triees
            }
            seuils={thresholds}
            refAnime={ref}
            onSelect={selectionner}
          />
          {pied}
        </div>
      </section>
    );
  }

  const legende = legendes(companies);

  return (
    <section className={`orbit-section vue-${vue}`}>
      <div className="orbit-header">
        <h2 className="orbit-title">{TITRE}</h2>
        <ControleVue vue={vue} onChange={choisirVue} />
      </div>
      <div className="orbit-panel">
        <div className="orbit-legend">
          <span ref={ref('legende-citee')}>
            <i className="orbit-legend-line is-cited" aria-hidden="true" />
            {legende.citee}
          </span>
          <span ref={ref('legende-revelee')} className="orbit-legend-revealed">
            <i className="orbit-legend-line is-uncited" aria-hidden="true" />
            {legende.revelee}
          </span>
        </div>
        <OrbiteSchema
          placements={placements}
          signalLabel={signalLabel}
          vue={vue}
          compact={affichees.length > SEUIL_COMPACT}
          refAnime={ref}
          onSelect={selectionner}
        />
        {pied}
      </div>
    </section>
  );
}
