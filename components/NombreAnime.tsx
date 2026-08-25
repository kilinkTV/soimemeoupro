"use client";

import { useEffect, useRef, useState } from "react";

const DUREE_MS = 900;

// Anime un nombre entier de 0 jusqu'à sa valeur finale quand il entre à l'écran (ex.
// "201" dans le badge d'accueil). État initial déjà à `valeur` (pas 0) : le HTML généré
// côté serveur et le tout premier rendu client affichent donc directement le bon
// chiffre — pas de flash "0" avant l'hydratation, ni de contenu manquant si le
// JavaScript est indisponible. L'animation ne fait que repartir de 0 après coup, une
// seule fois, quand l'IntersectionObserver confirme que l'élément est visible.
export default function NombreAnime({ valeur, className }: { valeur: number; className?: string }) {
  const [affiche, setAffiche] = useState(valeur);
  const ref = useRef<HTMLSpanElement>(null);
  const dejaAnime = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting || dejaAnime.current) return;
        dejaAnime.current = true;
        const debut = performance.now();
        function anime(maintenant: number) {
          const progres = Math.min((maintenant - debut) / DUREE_MS, 1);
          setAffiche(Math.round(valeur * progres));
          if (progres < 1) requestAnimationFrame(anime);
        }
        requestAnimationFrame(anime);
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [valeur]);

  return (
    <span ref={ref} className={className}>
      {affiche}
    </span>
  );
}
