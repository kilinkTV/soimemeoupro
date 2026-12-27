"use client";

import { useEffect, useState } from "react";
import type { SectionMdx } from "@/lib/tableDesMatieres";

const DECALAGE_PAR_DEFAUT = 96;

// Sommaire d'un article long, dans la colonne de droite : reste visible au défilement,
// sous l'en-tête (hauteur mesurée, elle varie selon la largeur d'écran), et met en avant
// la section en cours de lecture. Masqué sous 1024px, où il n'y a qu'une colonne.
export default function SommaireArticle({ sections }: { sections: SectionMdx[] }) {
  const [actif, setActif] = useState<string | null>(null);
  const [decalageHaut, setDecalageHaut] = useState(DECALAGE_PAR_DEFAUT);

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const majDecalage = () => setDecalageHaut(header.getBoundingClientRect().height + 8);
    majDecalage();
    const observer = new ResizeObserver(majDecalage);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (sections.length < 2) return;
    const elements = sections
      .map((section) => document.getElementById(section.slug))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActif(visible.target.id);
      },
      { rootMargin: `-${decalageHaut + 32}px 0px -70% 0px` }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections, decalageHaut]);

  if (sections.length < 2) return null;

  return (
    <nav aria-label="Sommaire de l'article" className="sticky z-10 hidden lg:block" style={{ top: decalageHaut + 16 }}>
      <p className="mb-2 font-bold">Dans cette page</p>
      <ul className="border-l-2 border-slate-300 dark:border-slate-700">
        {sections.map((section) => {
          const estActif = section.slug === actif;
          return (
            <li key={section.slug}>
              <a
                href={`#${section.slug}`}
                aria-current={estActif ? "location" : undefined}
                className={`-ml-0.5 block border-l-2 py-1.5 pl-4 text-sm transition-colors hover:text-brand-700 dark:hover:text-brand-400 ${
                  estActif
                    ? "border-brand-600 font-semibold text-brand-700 dark:text-brand-400"
                    : "border-transparent text-slate-600 dark:text-slate-400"
                }`}
              >
                {section.titre}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
