// Repérage d'un ticket d'opportunité depuis un autre élément de la page
// (schéma des entreprises rapprochées, lien partagé, historique).

export const idTicket = (companyId: string) => `ticket-${companyId}`;

/** Lit l'entreprise ciblée dans le hash de l'URL (#ticket-{id}). */
export function ticketDuHash(): string | null {
  const resultat = /^#ticket-(.+)$/.exec(window.location.hash);
  return resultat ? decodeURIComponent(resultat[1]) : null;
}

// Durée du dépliage d'un ticket (transition existante d'environ 250 ms)
const DUREE_DEPLIAGE_MS = 260;

/** Laisse le ticket se déplier, puis le repère (défilement + halo). */
export function ouvrirPuisReperer(companyId: string, reduit: boolean) {
  window.setTimeout(
    () => reperTicket(companyId, reduit),
    reduit ? 0 : DUREE_DEPLIAGE_MS,
  );
}

/** Fait défiler jusqu'au ticket et joue un halo de repérage. */
export function reperTicket(companyId: string, reduit: boolean): boolean {
  const ticket = document.getElementById(idTicket(companyId));
  if (!ticket) return false;

  ticket.scrollIntoView({
    behavior: reduit ? 'auto' : 'smooth',
    block: 'center',
  });

  // Retire puis remet la classe pour rejouer le halo à chaque clic
  ticket.classList.remove('is-targeted');
  void ticket.offsetWidth;
  ticket.classList.add('is-targeted');
  ticket.addEventListener(
    'animationend',
    () => ticket.classList.remove('is-targeted'),
    { once: true },
  );
  return true;
}
