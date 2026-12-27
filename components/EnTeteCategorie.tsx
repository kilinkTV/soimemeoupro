import type { ReactNode } from "react";
import type { Categorie } from "@/lib/types";
import ImageProjet from "@/components/ImageProjet";
import { PHOTO_PAR_CATEGORIE } from "@/lib/photos";

// Haut d'une page catégorie : le titre et son texte à gauche, la photo à droite (sans
// texte alternatif, elle n'apporte pas d'information).
export default function EnTeteCategorie({ categorie, children }: { categorie: Categorie; children: ReactNode }) {
  const photo = PHOTO_PAR_CATEGORIE[categorie];
  return (
    <div className={`grid overflow-hidden rounded-2xl bg-white dark:bg-slate-900 ${photo ? "lg:grid-cols-2" : ""}`}>
      <div className="space-y-3 self-center p-5 sm:p-8 lg:p-12">{children}</div>
      {photo && (
        <ImageProjet
          chemin={photo.chemin}
          largeur={photo.largeur}
          tailles="(min-width: 1024px) 45vw, 100vw"
          prioritaire
          className="order-first h-52 sm:h-72 lg:order-none lg:h-auto lg:min-h-96"
        />
      )}
    </div>
  );
}
