import type { ReactNode } from "react";
import ImageProjet from "@/components/ImageProjet";
import { PHOTO_PAR_PROJET } from "@/lib/photos";

// Haut d'une fiche projet. La photo n'apparaît que si elle montre ce projet, et seulement
// sur grand écran : sur téléphone, les deux prix doivent rester visibles sans défiler.
export default function EnTeteProjet({ projetId, children }: { projetId: string; children: ReactNode }) {
  const photo = PHOTO_PAR_PROJET[projetId];
  return (
    <div className={`grid overflow-hidden rounded-2xl bg-slate-900 text-white ${photo ? "lg:grid-cols-[3fr_2fr]" : ""}`}>
      <div className="space-y-3 self-center p-5 sm:p-8 lg:px-12">{children}</div>
      {photo && (
        <ImageProjet chemin={photo.chemin} largeur={photo.largeur} tailles="40vw" className="hidden min-h-72 lg:block" />
      )}
    </div>
  );
}
