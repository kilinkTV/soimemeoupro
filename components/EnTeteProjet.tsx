import type { ReactNode } from "react";
import ImageProjet from "@/components/ImageProjet";
import { PHOTO_PAR_PROJET } from "@/lib/photos";

// Haut d'une fiche projet. La photo n'apparaît que si elle montre ce projet, à droite
// du titre sur grand écran, en bandeau étroit au-dessus sur téléphone pour ne pas repousser
// les prix trop bas.
export default function EnTeteProjet({ projetId, children }: { projetId: string; children: ReactNode }) {
  const photo = PHOTO_PAR_PROJET[projetId];
  return (
    <div className={`grid overflow-hidden rounded-2xl bg-slate-900 text-white ${photo ? "lg:grid-cols-[3fr_2fr]" : ""}`}>
      <div className="space-y-3 self-center p-5 sm:p-8 lg:px-12">{children}</div>
      {photo && (
        <ImageProjet chemin={photo.chemin} largeur={photo.largeur} tailles="(min-width: 1024px) 40vw, 100vw" prioritaire className="order-first h-32 sm:h-48 lg:order-none lg:h-auto lg:min-h-72" />
      )}
    </div>
  );
}
