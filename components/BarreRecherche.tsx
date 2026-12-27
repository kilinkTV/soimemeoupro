"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ElementRecherche } from "@/lib/projets";
import { LABEL_PAR_CATEGORIE } from "@/lib/categories";
import { retirerAccents } from "@/lib/texte";

function hrefElement(element: ElementRecherche): string {
  switch (element.type) {
    case "projet":
      return `/projets/${element.id}`;
    case "guide":
      return `/guides/${element.id}`;
    case "terme":
      return `/glossaire#${element.id}`;
    case "faq":
      return `/faq#${element.id}`;
    case "actualite":
      return `/actualites#${element.id}`;
  }
}

// Libellé du groupe affiché au-dessus des résultats d'un type donné (en-tête de
// section dans la liste déroulante).
function groupeElement(element: ElementRecherche): string {
  switch (element.type) {
    case "projet":
      return LABEL_PAR_CATEGORIE[element.categorie];
    case "guide":
      return "Guides pratiques";
    case "terme":
      return "Glossaire";
    case "faq":
      return "FAQ";
    case "actualite":
      return "Actualités réglementaires";
  }
}

export default function BarreRecherche({
  index,
  grande = false,
}: {
  index: ElementRecherche[];
  // Version de l'accueil : champ haut, avec un bouton « Comparer ».
  grande?: boolean;
}) {
  const idListe = useId();
  const idOption = (i: number) => `${idListe}-${i}`;
  const [requete, setRequete] = useState("");
  const [ouvert, setOuvert] = useState(false);
  // Index du résultat mis en avant au clavier (flèches ↑/↓) — pattern ARIA combobox,
  // pour qu'Entrée valide le résultat visé plutôt que toujours le premier.
  const [surligne, setSurligne] = useState(0);
  const conteneurRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Raccourci "/" pour rejoindre la recherche depuis n'importe où sur le site (sans
    // avoir à viser la barre à la souris), sauf si l'utilisateur est déjà en train de
    // saisir du texte ailleurs (autre champ, ou avec une touche modificatrice type
    // Ctrl+/ réservée à autre chose).
    function surTouche(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const cible = e.target as HTMLElement;
      const dejaDansUnChamp = ["INPUT", "TEXTAREA"].includes(cible.tagName) || cible.isContentEditable;
      if (dejaDansUnChamp) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, []);

  const resultats = useMemo(() => {
    const q = retirerAccents(requete.trim().toLowerCase());
    if (q.length < 2) return [];
    // Cherche dans le nom, la sous-catégorie ("Freinage") et le libellé de catégorie
    // ("Auto & Moto"), pas seulement le nom exact du projet — ex. "frein" doit remonter
    // "Changement de plaquettes de frein" même si le mot n'est pas dans son propre nom.
    return index
      .filter((p) => {
        const champs = [
          p.nom,
          p.type === "projet" ? p.sousCategorie : "",
          p.type === "projet" ? LABEL_PAR_CATEGORIE[p.categorie] : "",
        ];
        return champs.some((champ) => retirerAccents(champ.toLowerCase()).includes(q));
      })
      .slice(0, 8);
  }, [requete, index]);

  useEffect(() => {
    // Remet la surbrillance clavier sur le premier résultat à chaque nouvelle liste
    // (nouvelle saisie) plutôt que de garder un index qui ne correspondrait plus à rien.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSurligne(0);
  }, [resultats]);

  useEffect(() => {
    if (!ouvert) return;

    function fermerSiExterieur(e: MouseEvent) {
      if (conteneurRef.current && !conteneurRef.current.contains(e.target as Node)) {
        setOuvert(false);
      }
    }
    function fermerSiEchap(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false);
    }

    document.addEventListener("mousedown", fermerSiExterieur);
    document.addEventListener("keydown", fermerSiEchap);
    return () => {
      document.removeEventListener("mousedown", fermerSiExterieur);
      document.removeEventListener("keydown", fermerSiEchap);
    };
  }, [ouvert]);

  function fermerEtReinitialiser() {
    setOuvert(false);
    setRequete("");
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cible = resultats[surligne] ?? resultats[0];
    if (cible) {
      router.push(hrefElement(cible));
      fermerEtReinitialiser();
    } else if (requete.trim() === "") {
      router.push("/projets");
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!ouvert || resultats.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSurligne((i) => (i + 1) % resultats.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSurligne((i) => (i - 1 + resultats.length) % resultats.length);
    }
  }

  return (
    <div ref={conteneurRef} className={`relative w-full text-slate-950 dark:text-slate-100 ${grande ? "max-w-3xl" : "max-w-xl"}`}>
      <form onSubmit={onSubmit} role="search" className={grande ? "flex flex-wrap gap-2.5" : undefined}>
        <div className={grande ? "relative flex-[5_1_15rem]" : "relative"}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={ouvert && resultats.length > 0}
            aria-controls={idListe}
            aria-autocomplete="list"
            aria-activedescendant={ouvert && resultats.length > 0 ? idOption(surligne) : undefined}
            value={requete}
            onChange={(e) => {
              setRequete(e.target.value);
              setOuvert(true);
            }}
            onFocus={() => setOuvert(true)}
            onKeyDown={onKeyDown}
            placeholder="Votre projet : vidange, parquet…"
            aria-label="Rechercher un projet ou un guide"
            className={`w-full rounded-md border border-slate-300 bg-white pl-11 text-slate-950 placeholder:text-slate-500 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400 ${
              grande ? "h-14 pr-4 text-lg" : "h-11 pr-9 text-base"
            }`}
          />
          {/* Indice de raccourci clavier, masqué dès que le champ contient du texte ou
              n'a plus de sens (écran tactile) : purement décoratif, aria-hidden. */}
          {!grande && requete.length === 0 && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 sm:block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
            >
              /
            </kbd>
          )}
        </div>
        {grande && (
          <button
            type="submit"
            className="h-14 flex-[1_0_9rem] rounded-md bg-brand-600 px-6 text-lg font-bold text-slate-950 transition-colors hover:bg-brand-500"
          >
            Comparer
          </button>
        )}
      </form>

      {ouvert && requete.trim().length >= 2 && (
        <div
          id={idListe}
          role="listbox"
          className="absolute left-0 top-full z-50 mt-2 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          {resultats.length > 0 ? (
            resultats.map((element, i) => {
              const groupe = groupeElement(element);
              // En-tête de groupe affiché uniquement au changement de catégorie/type,
              // pour repérer d'un coup d'œil d'où vient chaque résultat mélangé.
              const elementPrecedent = i > 0 ? resultats[i - 1] : null;
              const groupePrecedent = elementPrecedent === null ? null : groupeElement(elementPrecedent);
              const nouveauGroupe = groupe !== groupePrecedent;
              return (
                <div key={`${element.type}-${element.id}`}>
                  {nouveauGroupe && (
                    <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 first:pt-1">
                      {groupe}
                    </p>
                  )}
                  <Link
                    id={idOption(i)}
                    role="option"
                    aria-selected={i === surligne}
                    href={hrefElement(element)}
                    onClick={fermerEtReinitialiser}
                    onMouseEnter={() => setSurligne(i)}
                    className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-brand-50 dark:hover:bg-slate-800 ${
                      i === surligne ? "bg-brand-50 dark:bg-slate-800" : ""
                    }`}
                  >
                    <span className="font-medium text-slate-900 dark:text-slate-100">{element.nom}</span>
                    {element.type === "projet" && (
                      <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{element.sousCategorie}</span>
                    )}
                  </Link>
                </div>
              );
            })
          ) : (
            <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">Aucun résultat trouvé.{" "}
              <Link href="/projets" onClick={fermerEtReinitialiser} className="underline">
                Voir tous les projets
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
