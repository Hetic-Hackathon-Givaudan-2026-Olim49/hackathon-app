import { useEffect, useState } from 'react';
import { BandeauDemo } from '../components/BandeauDemo';
import { ChoixCiblage } from '../components/ChoixCiblage';
import { IconeCheck } from '../components/Icones';
import {
  getProfiles,
  type Ciblage,
  type CodePays,
  type Profil,
} from '../data/api';
import { naviguer } from '../router';

export function Accueil({
  pays,
  onPays,
  ciblage,
  onCiblage,
}: {
  pays: CodePays;
  onPays: (pays: CodePays) => void;
  ciblage: Ciblage;
  onCiblage: (ciblage: Ciblage) => void;
}) {
  const [profils, setProfils] = useState<Profil[]>([]);

  useEffect(() => {
    getProfiles().then(setProfils);
  }, []);

  return (
    <main className="profile-screen screen-enter">
      <BandeauDemo />
      <div className="profile-heading">
        <span className="eyebrow">Veille commerciale augmentée</span>
        <h1>Givaudan Match</h1>
        <p>
          L’actualité qui compte pour vos clients, traduite en opportunités.
        </p>
      </div>
      <section className="country-card setup-card">
        <div className="welcome">
          <span className="overline">Votre espace</span>
          <h2>Bonjour Léa</h2>
          <p>Dans quel pays travaillez-vous&nbsp;?</p>
        </div>
        <div className="country-grid">
          {profils.map((profil) => (
            <button
              key={profil.code}
              className={`country-tile ${pays === profil.code ? 'selected' : ''}`}
              onClick={() => onPays(profil.code)}
            >
              <span className="country-code">{profil.code}</span>
              <span>{profil.nom}</span>
              <span className="tile-check">
                <IconeCheck />
              </span>
            </button>
          ))}
        </div>
        <div className="targeting-step">
          <div className="step-heading">
            <span>2</span>
            <div>
              <h3>Mon ciblage</h3>
              <p>Votre ciblage s’applique aux prochaines actualités.</p>
            </div>
          </div>
          <ChoixCiblage value={ciblage} onChange={onCiblage} />
        </div>
        <div className="country-footer">
          <p>
            Vous recevrez les opportunités qui concernent les entreprises de ce
            pays.
          </p>
          <button
            className="button primary"
            onClick={() => naviguer('/rapports')}
          >
            Voir mes rapports <span>→</span>
          </button>
        </div>
      </section>
    </main>
  );
}
