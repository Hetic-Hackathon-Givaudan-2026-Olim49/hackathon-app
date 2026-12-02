// Contenu déplié d'un ticket : rattachement, chaîne d'impact, opportunité, sources.

import {
  labels,
  libelleDivision,
  libelleType,
  type Fiche,
} from '../../data/api';
import { formatDate } from '../../format';
import { EtiquetteBasePublique, Puce, PuceConfiance } from './Puces';

/** « Soin du visage · France » */
/** Garde les `max` premiers libellés et résume le reste en « +n ». */
function abreger(libelles: string[], max: number) {
  return libelles.length > max
    ? [...libelles.slice(0, max), `+${libelles.length - max}`]
    : libelles;
}

/** Catégories et pays de l'entreprise ; abrégé par défaut (l'API en renvoie parfois une dizaine). */
export function segment(fiche: Fiche, complet = false) {
  const categories = fiche.entreprise.categories.map(
    (code) => labels.categories[code as keyof typeof labels.categories] ?? code,
  );
  const pays = fiche.entreprise.pays.map(
    (code) => labels.pays[code as keyof typeof labels.pays] ?? code,
  );
  if (complet) return [...categories, ...pays].join(' · ');
  return [...abreger(categories, 2), ...abreger(pays, 3)].join(' · ');
}

export function fenetre(fiche: Fiche) {
  const valeur = fiche.opportunite.fenetre_action;
  return valeur === 'inconnu' || !valeur ? 'non précisée' : valeur;
}

function LienFichePublique({ fiche }: { fiche: Fiche }) {
  return (
    <span className="tk-lien-ligne">
      <a href={fiche.entreprise.source} target="_blank" rel="noopener">
        Fiche publique {fiche.entreprise.nom} ↗
      </a>
      <EtiquetteBasePublique />
    </span>
  );
}

function Rattachement({ fiche }: { fiche: Fiche }) {
  return (
    <section className="tk-section">
      <h4 className="tk-label">Pourquoi elle est rattachée</h4>
      <p className="tk-raison">{fiche.entreprise.raison}</p>
      <LienFichePublique fiche={fiche} />
    </section>
  );
}

function ChaineImpact({ fiche }: { fiche: Fiche }) {
  const impact =
    fiche.opportunite.division_givaudan === 'Taste & Wellbeing'
      ? 'Impact sur le goût'
      : 'Impact sur le parfum';
  return (
    <section className="tk-hypothese">
      <h4 className="tk-hypothese-titre">Hypothèse · La chaîne d’impact</h4>
      <div className="tk-chaine">
        {fiche.chaine_impact.map((maillon, index) => (
          <div className="tk-chaine-ligne" key={index}>
            <div className="tk-case">
              <small className="is-fait">Fait</small>
              {maillon.fait}
            </div>
            <span className="tk-fleche" aria-hidden="true">
              →
            </span>
            <div className="tk-case">
              <small>Conséquence pour l’entreprise</small>
              {maillon.consequence}
            </div>
            <span className="tk-fleche" aria-hidden="true">
              →
            </span>
            <div className="tk-case">
              <small>{impact}</small>
              {maillon.impact_sensoriel}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Opportunite({ fiche }: { fiche: Fiche }) {
  return (
    <section className="tk-hypothese">
      <div className="tk-hypothese-entete">
        <h4 className="tk-hypothese-titre">Hypothèse · L’opportunité</h4>
        <PuceConfiance value={fiche.confiance} />
      </div>
      <p className="tk-opportunite">{fiche.opportunite.hypothese}</p>
      <div className="tk-puces">
        <Puce blanche>{libelleType(fiche.opportunite.type_opportunite)}</Puce>
        <Puce blanche>
          {libelleDivision(fiche.opportunite.division_givaudan)}
        </Puce>
        <Puce blanche>Fenêtre d’action : {fenetre(fiche)}</Puce>
      </div>
    </section>
  );
}

function Sources({ fiche }: { fiche: Fiche }) {
  return (
    <section className="tk-section">
      <h4 className="tk-label">Sources</h4>
      <ul className="tk-sources">
        <li>
          <a href={fiche.signal.url} target="_blank" rel="noopener">
            {fiche.signal.titre} ↗
          </a>{' '}
          <span>
            {fiche.signal.media} · {formatDate(fiche.signal.date)}
          </span>
        </li>
        <li>
          <LienFichePublique fiche={fiche} />
        </li>
      </ul>
    </section>
  );
}

export function BlocsTicket({ fiche }: { fiche: Fiche }) {
  return (
    <>
      <Rattachement fiche={fiche} />
      <ChaineImpact fiche={fiche} />
      <Opportunite fiche={fiche} />
      <Sources fiche={fiche} />
    </>
  );
}
