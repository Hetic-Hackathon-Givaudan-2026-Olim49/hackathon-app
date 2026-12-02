// Lecture de la révélation : vue affichée, animations en cours (Web Animations API)
// et mémorisation « déjà vue » par rapport.

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { Vue } from './geometrie';
import {
  DECALAGE_REVELE_MS,
  DUREE_TOTALE_MS,
  SORTIE,
  type Animer,
  type ModeLecture,
} from './scenarios';

type Lecture = { mode: ModeLecture; n: number };

const cleVue = (reportId: string) => `gm:reveal-seen:${reportId}`;

function dejaVu(reportId: string): boolean {
  try {
    return localStorage.getItem(cleVue(reportId)) !== null;
  } catch {
    return false;
  }
}

function marquerVu(reportId: string) {
  try {
    localStorage.setItem(cleVue(reportId), new Date().toISOString());
  } catch {
    // Stockage indisponible : la révélation sera rejouée, sans gravité
  }
}

export function useRevelation({
  reportId,
  skipReveal,
  reduit,
  jouer,
}: {
  reportId: string;
  /** Affiche directement l’état final. */
  skipReveal: boolean;
  /** prefers-reduced-motion : aucune animation. */
  reduit: boolean;
  /** Scénario à jouer (schéma ou liste selon l’affichage). */
  jouer: (animer: Animer, mode: ModeLecture) => void;
}) {
  const [vue, setVue] = useState<Vue>('revele');
  const [lecture, setLecture] = useState<Lecture | null>(() =>
    skipReveal || dejaVu(reportId) ? null : { mode: 'complet', n: 0 },
  );
  const elements = useRef(new Map<string, HTMLElement | null>());
  const animations = useRef<Animation[]>([]);
  const lectureCompleteEnCours = useRef(false);
  const jouerActuel = useRef(jouer);
  jouerActuel.current = jouer;

  /** Enregistre un élément animable sous une clé (à passer en `ref`). */
  const ref = useCallback(
    (cle: string) => (el: HTMLElement | null) => {
      elements.current.set(cle, el);
    },
    [],
  );

  const annuler = useCallback(() => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  }, []);

  // Joue la lecture demandée avant l’affichage (pas de clignotement)
  useLayoutEffect(() => {
    if (!lecture) return;
    annuler();
    if (reduit) {
      if (lecture.mode === 'complet') marquerVu(reportId);
      return;
    }

    const decalage = lecture.mode === 'complet' ? 0 : DECALAGE_REVELE_MS;
    const animer: Animer = (cle, images, debut, duree, easing = SORTIE) => {
      const el = elements.current.get(cle);
      if (!el) return;
      animations.current.push(
        el.animate(images, {
          delay: Math.max(0, debut + decalage),
          duration: duree,
          easing,
          // Les éléments sont rendus dans leur état final ; l’animation part de l’état initial
          fill: 'backwards',
        }),
      );
    };
    jouerActuel.current(animer, lecture.mode);

    if (lecture.mode !== 'complet') return;
    lectureCompleteEnCours.current = true;
    const timer = window.setTimeout(() => {
      lectureCompleteEnCours.current = false;
      marquerVu(reportId);
    }, DUREE_TOTALE_MS);
    return () => window.clearTimeout(timer);
    // Ne rejoue que sur une nouvelle demande de lecture
  }, [lecture]);

  // En quittant la page pendant la première lecture, la révélation compte comme vue
  useEffect(
    () => () => {
      annuler();
      if (lectureCompleteEnCours.current) marquerVu(reportId);
    },
    [annuler, reportId],
  );

  const choisirVue = (nouvelle: Vue) => {
    if (nouvelle === vue) return;
    annuler();
    setVue(nouvelle);
    if (nouvelle === 'revele') setLecture({ mode: 'revele', n: Date.now() });
  };

  /** « Revoir l’animation » : vue « révèle » et les 3 temps depuis 0. */
  const revoir = () => {
    setVue('revele');
    setLecture({ mode: 'complet', n: Date.now() });
  };

  return { vue, ref, choisirVue, revoir };
}
