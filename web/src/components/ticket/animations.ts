// Animations des tickets d'opportunité (Web Animations API).
// Chaque fonction se termine par une promesse : l'état n'est mis à jour qu'ensuite.

export const SORTIE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const REBOND = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

const MARGE_TICKET = '16px';

const attendre = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Termine sans erreur même si l'animation est annulée (démontage). */
const fin = (animation: Animation) =>
  animation.finished.then(
    () => undefined,
    () => undefined,
  );

/** Dépli : hauteur 0 → hauteur naturelle, opacité 0 → 1. */
export function deplier(corps: HTMLElement) {
  corps.style.overflow = 'hidden';
  const animation = corps.animate(
    [
      { height: '0px', opacity: 0 },
      { height: `${corps.scrollHeight}px`, opacity: 1 },
    ],
    { duration: 250, easing: SORTIE },
  );
  return fin(animation).then(() => {
    corps.style.overflow = '';
  });
}

/** Pli : hauteur actuelle → 0, opacité 1 → 0 (le corps est retiré ensuite). */
export function plier(corps: HTMLElement) {
  corps.style.overflow = 'hidden';
  return fin(
    corps.animate(
      [
        { height: `${corps.offsetHeight}px`, opacity: 1 },
        { height: '0px', opacity: 0 },
      ],
      { duration: 250, easing: SORTIE, fill: 'forwards' },
    ),
  );
}

/** Referme le conteneur du ticket : les tickets suivants remontent. */
function refermer(conteneur: HTMLElement, duree: number) {
  conteneur.style.overflow = 'hidden';
  return fin(
    conteneur.animate(
      [
        { height: `${conteneur.offsetHeight}px`, marginBottom: MARGE_TICKET },
        { height: '0px', marginBottom: '0px' },
      ],
      { duration: duree, easing: SORTIE, fill: 'forwards' },
    ),
  );
}

/**
 * Retenir (≈ 750 ms) : pastille de validation, envol de la carte vers l'onglet
 * Historique, puis fermeture du conteneur. `onArrivee` est appelé à l'arrivée.
 */
export async function animerRetenir({
  conteneur,
  carte,
  pastille,
  cible,
  onArrivee,
}: {
  conteneur: HTMLElement;
  carte: HTMLElement;
  pastille: HTMLElement | null;
  cible: Element | null;
  onArrivee: () => void;
}) {
  pastille?.animate(
    [
      { transform: 'scale(.7)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1 },
    ],
    { duration: 200, easing: REBOND },
  );
  await attendre(150);

  const depart = carte.getBoundingClientRect();
  const arrivee = cible?.getBoundingClientRect();
  const dx = arrivee
    ? arrivee.left + arrivee.width / 2 - (depart.left + depart.width / 2)
    : 0;
  const dy = arrivee
    ? arrivee.top + arrivee.height / 2 - (depart.top + depart.height / 2)
    : 0;
  // Passe au-dessus de l'en-tête pendant le vol
  carte.style.zIndex = '80';
  await fin(
    carte.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0 },
      ],
      { duration: 300, easing: SORTIE, fill: 'forwards' },
    ),
  );
  onArrivee();
  await refermer(conteneur, 300);
}

/** Écarter (≈ 400 ms) : la carte s'estompe en descendant, puis le conteneur se referme. */
export async function animerEcarter(
  conteneur: HTMLElement,
  carte: HTMLElement,
) {
  conteneur.style.overflow = 'hidden';
  carte.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(8px)' },
    ],
    { duration: 250, easing: SORTIE, fill: 'forwards' },
  );
  await attendre(150);
  await refermer(conteneur, 250);
}

/** Annuler un écart : animation inverse à la réinsertion du ticket. */
export function animerRetour(conteneur: HTMLElement, carte: HTMLElement) {
  conteneur.style.overflow = 'hidden';
  const animations = [
    conteneur.animate(
      [
        { height: '0px', marginBottom: '0px' },
        {
          height: `${conteneur.offsetHeight}px`,
          marginBottom: MARGE_TICKET,
        },
      ],
      { duration: 300, easing: SORTIE },
    ),
    carte.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 300, delay: 100, easing: SORTIE, fill: 'backwards' },
    ),
  ];
  void Promise.all(animations.map(fin)).then(() => {
    conteneur.style.overflow = '';
  });
  return () => animations.forEach((animation) => animation.cancel());
}

/** Pulsation du compteur de l'onglet Historique. */
export function pulser(element: HTMLElement) {
  element.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.3)' },
      { transform: 'scale(1)' },
    ],
    { duration: 300, easing: REBOND },
  );
}
