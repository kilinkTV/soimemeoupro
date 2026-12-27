import type { ReactNode } from "react";
import type { Categorie } from "@/lib/types";
import ImageProjet from "@/components/ImageProjet";

// Photos libres de droits (Pexels, licence gratuite, aucune attribution requise) —
// mêmes conditions d'usage que les photos du carrousel d'accueil. Choisies pour
// montrer le geste plutôt qu'un décor : ça garde un lien visuel avec le "faire
// soi-même" du site plutôt qu'une simple photo d'ambiance.
// Largeur des JPEG sources (public/images/categories/) : nécessaire pour construire
// le srcset responsive (lib/images.ts), next/image ne pouvant pas le générer lui-même
// en export statique (unoptimized: true).
const IMAGE_PAR_CATEGORIE: Record<Categorie, { chemin: string; largeur: number }> = {
  auto: { chemin: "/images/categories/auto.jpg", largeur: 1600 },
  maison: { chemin: "/images/categories/maison.jpg", largeur: 1600 },
  jardin: { chemin: "/images/categories/jardin.jpg", largeur: 1600 },
  electromenager: { chemin: "/images/categories/electromenager.jpg", largeur: 1600 },
  velo: { chemin: "/images/categories/velo.jpg", largeur: 1600 },
  piscine: { chemin: "/images/categories/piscine.jpg", largeur: 1600 },
  domotique: { chemin: "/images/categories/domotique.jpg", largeur: 1600 },
  ameublement: { chemin: "/images/categories/ameublement.jpg", largeur: 1600 },
  electricite: { chemin: "/images/categories/electricite.jpg", largeur: 1600 },
  plomberie: { chemin: "/images/categories/plomberie.jpg", largeur: 1600 },
  energie: { chemin: "/images/categories/energie.jpg", largeur: 1600 },
};

// Haut d'une page catégorie ou d'une fiche projet : le titre et son texte à gauche, la
// photo à droite (sans texte alternatif, elle n'apporte pas d'information).
export default function EnTeteCategorie({
  categorie,
  fiche = false,
  children,
}: {
  categorie: Categorie;
  // Fiche projet : fond sombre, plus bas, et photo seulement sur grand écran pour que les
  // deux prix restent visibles dès l'arrivée sur la page.
  fiche?: boolean;
  children: ReactNode;
}) {
  const { chemin, largeur } = IMAGE_PAR_CATEGORIE[categorie];
  return (
    <div
      className={`grid overflow-hidden rounded-2xl ${
        fiche ? "bg-slate-900 text-white lg:grid-cols-[3fr_2fr]" : "bg-white lg:grid-cols-2 dark:bg-slate-900"
      }`}
    >
      <div className={`space-y-3 self-center p-5 sm:p-8 lg:px-12 ${fiche ? "" : "lg:py-12"}`}>{children}</div>
      <ImageProjet
        chemin={chemin}
        largeur={largeur}
        tailles="(min-width: 1024px) 45vw, 100vw"
        prioritaire={!fiche}
        className={`lg:order-none lg:h-auto ${fiche ? "hidden lg:block" : "order-first h-52 sm:h-72 lg:min-h-96"}`}
      />
    </div>
  );
}
