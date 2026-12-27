import { srcSetResponsive, srcSetWebp } from "@/lib/images";

// <picture>/<img> natifs plutôt que next/image : `unoptimized: true` (export statique)
// l'empêche de générer un srcset ou du WebP, on les construit nous-mêmes (lib/images.ts).
export default function ImageProjet({
  chemin,
  largeur,
  tailles,
  alt = "",
  prioritaire = false,
  className = "",
}: {
  chemin: string;
  largeur: number;
  tailles: string;
  alt?: string;
  prioritaire?: boolean;
  className?: string;
}) {
  return (
    <picture className={`relative block overflow-hidden ${className}`}>
      <source type="image/webp" srcSet={srcSetWebp(chemin, largeur)} sizes={tailles} />
      <img
        src={chemin}
        srcSet={srcSetResponsive(chemin, largeur)}
        sizes={tailles}
        alt={alt}
        loading={prioritaire ? "eager" : "lazy"}
        fetchPriority={prioritaire ? "high" : "auto"}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </picture>
  );
}
