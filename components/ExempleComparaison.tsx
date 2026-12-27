"use client";

import { useState } from "react";
import Link from "next/link";
import ImageProjet from "@/components/ImageProjet";
import { formatEuros, formatHeures } from "@/lib/format";
import type { ApercuComparaison } from "@/lib/apercuCout";
import type { Photo } from "@/lib/photos";

export interface ExempleProjet extends ApercuComparaison {
  id: string;
  court: string;
  titre: string;
  photo: Photo;
}

function conseil({ diy, pro, verdict }: ApercuComparaison): { titre: string; detail: string } {
  const ecart = formatEuros(Math.abs(pro - diy));
  return verdict === "diy-recommande"
    ? { titre: "Faites-le vous-même.", detail: `Environ ${ecart} d'économie.` }
    : { titre: "Appelez un pro.", detail: `Environ ${ecart} de moins, si vous devez acheter les outils.` };
}

// Démonstration de l'accueil : un clic sur un projet montre ce que donne le site, avec
// les mêmes chiffres que la fiche (calculés côté serveur, voir app/page.tsx).
export default function ExempleComparaison({ exemples }: { exemples: ExempleProjet[] }) {
  const [id, setId] = useState(exemples[0]?.id);
  const exemple = exemples.find((e) => e.id === id);
  if (!exemple) return null;
  const { titre, detail } = conseil(exemple);
  const chiffres = [
    { label: "Vous-même", valeur: formatEuros(exemple.diy) },
    { label: "Un pro", valeur: formatEuros(exemple.pro) },
    { label: "Votre temps", valeur: formatHeures(exemple.heures) },
  ];

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Exemples de projets" className="flex flex-wrap gap-2">
        {exemples.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={e.id === id}
            onClick={() => setId(e.id)}
            className={`min-h-11 rounded-md px-4 font-semibold transition-colors ${
              e.id === id
                ? "bg-slate-950 text-white dark:bg-slate-100 dark:text-slate-950"
                : "bg-white hover:text-brand-700 dark:bg-slate-900 dark:hover:text-brand-400"
            }`}
          >
            {e.court}
          </button>
        ))}
      </div>

      <div className="grid overflow-hidden rounded-xl bg-white md:grid-cols-[2fr_3fr] dark:bg-slate-900">
        <ImageProjet
          key={exemple.id}
          chemin={exemple.photo.chemin}
          largeur={exemple.photo.largeur}
          tailles="(min-width: 768px) 40vw, 100vw"
          className="h-56 md:h-full md:min-h-80"
        />
        <div aria-live="polite" className="flex flex-col justify-center gap-5 p-5 sm:p-8 lg:p-12">
          <p className="text-xl font-bold lg:text-2xl">{exemple.titre}</p>
          <dl className="flex flex-wrap gap-x-10 gap-y-3 lg:gap-x-14">
            {chiffres.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd className="whitespace-nowrap text-4xl font-extrabold leading-tight tracking-tight lg:text-6xl">
                  {c.valeur}
                </dd>
              </div>
            ))}
          </dl>
          <p className="border-t-2 border-dashed border-slate-300 pt-4 text-lg dark:border-slate-700">
            <strong className="text-xl text-brand-700 lg:text-2xl dark:text-brand-400">{titre}</strong> {detail}
          </p>
          <Link href={`/projets/${exemple.id}`} className="self-start font-semibold underline underline-offset-4 hover:text-brand-700 dark:hover:text-brand-400">
            Voir le détail et les étapes
          </Link>
        </div>
      </div>
    </div>
  );
}
