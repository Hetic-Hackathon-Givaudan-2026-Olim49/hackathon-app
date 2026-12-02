import { useState } from 'react';

export function Pertinence({
  value,
  long = false,
}: {
  value: number;
  long?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relevance-wrap" onClick={(e) => e.stopPropagation()}>
      <div className="relevance">
        <span>
          {long ? 'Pertinence de l’actualité' : 'Pertinence'} {value}&nbsp;%
        </span>
        <button
          className="info-button"
          onClick={() => setOpen(!open)}
          aria-label="Comprendre la pertinence"
        >
          i
        </button>
        <i>
          <b style={{ width: `${value}%` }} />
        </i>
      </div>
      {open && (
        <div className="info-popover">
          La pertinence indique à quel point l’actualité est proche des thèmes
          que vous suivez. C’est un indicateur de tri, pas une probabilité.
        </div>
      )}
    </div>
  );
}
