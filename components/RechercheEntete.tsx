"use client";

import { usePathname } from "next/navigation";
import BarreRecherche from "@/components/BarreRecherche";
import type { ElementRecherche } from "@/lib/projets";

// L'accueil a déjà sa grande barre de recherche : pas de doublon dans l'en-tête.
export default function RechercheEntete({ index }: { index: ElementRecherche[] }) {
  if (usePathname() === "/") return null;
  return (
    <div className="order-last basis-full md:order-none md:flex-1 md:basis-0">
      <BarreRecherche index={index} />
    </div>
  );
}
