import { useEffect, useState } from 'react';
import {
  analyzeArticle,
  SOURCE_DONNEES,
  type ResultatAnalyse,
} from '../data/api';
import { IconeCheck } from './Icones';

type Issue = ResultatAnalyse['statut'];

const ETAPES = ['Collecter', 'Filtrer', 'Analyser', 'Rapprocher', 'Proposer'];
const DUREE_ETAPE_MS = 800;

export function ModalAnalyse({
  onClose,
  onCree,
}: {
  onClose: () => void;
  onCree: (actualiteId: string) => void;
}) {
  const [url, setUrl] = useState('');
  const [issue, setIssue] = useState<Issue>('cree');
  const [etape, setEtape] = useState(-1);
  const [resultat, setResultat] = useState<ResultatAnalyse | null>(null);

  // Animation des étapes, en parallèle de l'appel au module de données
  useEffect(() => {
    if (etape < 0 || etape >= ETAPES.length) return;
    const timer = window.setTimeout(
      () => setEtape((courante) => courante + 1),
      DUREE_ETAPE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [etape]);

  const lancer = () => {
    setResultat(null);
    setEtape(0);
    analyzeArticle(url.trim(), issue)
      .then(setResultat)
      .catch(() => setResultat({ statut: 'inaccessible' }));
  };

  const enCours = etape >= 0 && (etape < ETAPES.length || !resultat);
  const termine = !enCours && etape >= 0 && resultat;
  const fermable = etape < 0 || Boolean(termine);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={fermable ? onClose : undefined}
    >
      <section
        className="article-modal analysis-modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {fermable && (
          <button className="modal-close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        )}
        <span className="eyebrow">Analyse ponctuelle</span>
        {etape < 0 ? (
          <>
            <h2>Analyser un article</h2>
            <p>
              L’IA vérifiera sa pertinence et cherchera les entreprises
              concernées.
            </p>
            <label>
              Lien de l’article
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://media.example/article"
                autoFocus
              />
            </label>
            {SOURCE_DONNEES === 'demo' && (
              <label>
                Issue de démonstration
                <select
                  value={issue}
                  onChange={(e) => setIssue(e.target.value as Issue)}
                >
                  <option value="cree">Rapport créé</option>
                  <option value="hors_ciblage">Hors ciblage</option>
                  <option value="inaccessible">Article inaccessible</option>
                </select>
              </label>
            )}
            <button
              className="button primary"
              disabled={!url.trim()}
              onClick={lancer}
            >
              Lancer l’analyse
            </button>
          </>
        ) : enCours || !resultat ? (
          <>
            <h2>Analyse en cours</h2>
            <div className="modal-steps">
              {ETAPES.map((libelle, index) => (
                <div
                  className={
                    index < etape ? 'complete' : index === etape ? 'active' : ''
                  }
                  key={libelle}
                >
                  <span>{index < etape ? <IconeCheck /> : index + 1}</span>
                  {libelle}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="analysis-result">
            <span
              className={`result-mark ${resultat.statut === 'cree' ? 'success' : ''}`}
            >
              {resultat.statut === 'cree' ? <IconeCheck /> : '!'}
            </span>
            {resultat.statut === 'cree' ? (
              <>
                <h2>Rapport créé</h2>
                <button
                  className="button primary"
                  onClick={() => onCree(resultat.actualiteId)}
                >
                  Voir le rapport
                </button>
              </>
            ) : resultat.statut === 'inaccessible' ? (
              <>
                <h2>Article inaccessible, réessayez</h2>
                <button className="button primary" onClick={() => setEtape(-1)}>
                  Réessayer
                </button>
              </>
            ) : (
              <>
                <h2>Cette actualité ne correspond pas à vos thèmes</h2>
                <button className="button primary" onClick={onClose}>
                  Fermer
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
