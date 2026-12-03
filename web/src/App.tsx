import { useState } from 'react';
import { Entete } from './components/Entete';
import { ModalCiblage } from './components/ModalCiblage';
import { labels, type Ciblage, type CodePays } from './data/api';
import { useRapport } from './hooks/useRapport';
import { Accueil } from './pages/Accueil';
import { Historique } from './pages/Historique';
import { Rapport } from './pages/Rapport';
import { Rapports } from './pages/Rapports';
import { naviguer, useRoute } from './router';

const ciblageVide: Ciblage = { familles: [], types: [], divisions: [] };

export function App() {
  const route = useRoute();
  const [pays, setPays] = useState<CodePays>('FR');
  const [ciblage, setCiblage] = useState<Ciblage>(ciblageVide);
  const [modalCiblage, setModalCiblage] = useState(false);
  const { etat, recharger } = useRapport(pays, ciblage);

  const entete = (
    <Entete
      pays={labels.pays[pays]}
      // Bandeau seulement si l'API Data annonce elle-même son jeu de démonstration
      demo={etat.statut === 'pret' && etat.mode !== 'live'}
      ciblage={ciblage}
      onCiblage={() => setModalCiblage(true)}
    />
  );

  let contenu;
  switch (route.page) {
    case 'accueil':
      contenu = (
        <Accueil
          pays={pays}
          onPays={setPays}
          ciblage={ciblage}
          onCiblage={setCiblage}
        />
      );
      break;
    case 'rapports':
      contenu = (
        <Rapports entete={entete} etat={etat} onRecharger={recharger} />
      );
      break;
    case 'rapport':
      contenu = (
        <Rapport
          id={route.id}
          entete={entete}
          etat={etat}
          onRecharger={recharger}
        />
      );
      break;
    case 'historique':
      contenu = <Historique entete={entete} />;
      break;
    case 'introuvable':
      contenu = (
        <div className="screen-enter">
          {entete}
          <main className="page">
            <div className="reports-state">
              <h2>Cette page n’existe pas.</h2>
              <button
                className="button secondary"
                onClick={() => naviguer('/')}
              >
                Retour à l’accueil
              </button>
            </div>
          </main>
        </div>
      );
  }

  return (
    <>
      {contenu}
      {modalCiblage && (
        <ModalCiblage
          value={ciblage}
          onChange={setCiblage}
          onClose={() => setModalCiblage(false)}
        />
      )}
    </>
  );
}
