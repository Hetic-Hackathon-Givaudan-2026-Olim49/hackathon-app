export function IconeCheck() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m4.5 10.2 3.4 3.4 7.7-7.7" />
    </svg>
  );
}

export function IconeEtincelle() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 1.8c.5 4.9 3.1 7.6 8.1 8.1-5 .5-7.6 3.2-8.1 8.2-.5-5-3.2-7.7-8.1-8.2C6.8 9.4 9.5 6.7 10 1.8Z" />
    </svg>
  );
}

export function IconeHorloge() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 5.7v4.7l3 1.8" />
    </svg>
  );
}

export function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`chevron ${open ? 'open' : ''}`}
      viewBox="0 0 20 20"
      aria-hidden="true"
    >
      <path d="m5 8 5 5 5-5" />
    </svg>
  );
}
