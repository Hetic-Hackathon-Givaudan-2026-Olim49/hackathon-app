import type { Ciblage } from '../data/api';
import { ChoixCiblage } from './ChoixCiblage';

export function ModalCiblage({
  value,
  onChange,
  onClose,
}: {
  value: Ciblage;
  onChange: (value: Ciblage) => void;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        className="article-modal targeting-modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fermer">
          ×
        </button>
        <span className="eyebrow">Préférences</span>
        <h2>Mon ciblage</h2>
        <p>Votre ciblage s’applique aux prochaines actualités.</p>
        <ChoixCiblage value={value} onChange={onChange} />
        <button className="button primary" onClick={onClose}>
          Appliquer
        </button>
      </section>
    </div>
  );
}
