import {
  labels,
  type Ciblage,
  type Division,
  type Famille,
  type TypeOpportunite,
} from '../data/api';
import { IconeCheck } from './Icones';

const titres: Record<keyof Ciblage, string> = {
  familles: 'Thèmes',
  types: 'Types d’opportunité',
  divisions: 'Division',
};

export function ChoixCiblage({
  value,
  onChange,
}: {
  value: Ciblage;
  onChange: (value: Ciblage) => void;
}) {
  const groupe = <T extends string>(
    cle: keyof Ciblage,
    entrees: [T, string][],
  ) => (
    <div className="target-group">
      <strong>{titres[cle]}</strong>
      <div className="target-pills">
        {entrees.map(([code, libelle]) => {
          const valeurs = value[cle] as string[];
          const coche = valeurs.includes(code);
          return (
            <button
              type="button"
              key={code}
              className={coche ? 'selected' : ''}
              aria-pressed={coche}
              onClick={() =>
                onChange({
                  ...value,
                  [cle]: coche
                    ? valeurs.filter((item) => item !== code)
                    : [...valeurs, code],
                })
              }
            >
              {coche && <IconeCheck />} {libelle}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="targeting-fields">
      {groupe(
        'familles',
        Object.entries(labels.familles) as [Famille, string][],
      )}
      {groupe(
        'types',
        Object.entries(labels.types) as [TypeOpportunite, string][],
      )}
      {groupe(
        'divisions',
        Object.entries(labels.divisions) as [Division, string][],
      )}
      <small>Rien de coché = tout</small>
    </div>
  );
}
