import type { Categorie } from "@/lib/types";

const METIER_PAR_CATEGORIE: Record<Categorie, string> = {
  auto: "garagiste",
  maison: "artisan travaux maison",
  jardin: "paysagiste jardinier",
  electromenager: "réparateur électroménager",
  velo: "réparation vélo",
  piscine: "pisciniste",
  domotique: "électricien domotique",
  ameublement: "tapissier ameublement",
  electricite: "électricien",
  plomberie: "plombier",
  energie: "installateur panneaux solaires",
};

// La catégorie "Énergie" couvre des métiers très différents selon la sous-catégorie
// (solaire, recharge véhicule, électricité, plomberie/chauffage) : le métier par
// catégorie ci-dessus ne convient qu'au solaire, d'où ces surcharges ciblées.
const METIER_PAR_SOUS_CATEGORIE: Partial<Record<string, string>> = {
  "Recharge véhicule": "électricien borne de recharge",
  "Gestion de l'énergie": "électricien",
  "Économies d'énergie": "chauffagiste plombier",
};

// Simple lien : Google Maps centre lui-même la recherche autour de la personne.
export default function TrouverArtisan({
  categorie,
  sousCategorie,
}: {
  categorie: Categorie;
  sousCategorie?: string;
}) {
  const metier = (sousCategorie && METIER_PAR_SOUS_CATEGORIE[sousCategorie]) || METIER_PAR_CATEGORIE[categorie];

  return (
    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
      <a
        href={`https://www.google.com/maps/search/${encodeURIComponent(metier)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-brand-500"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
          <path d="M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
        Trouver un artisan près de chez vous
      </a>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Ouvre une recherche «&nbsp;{metier}&nbsp;» sur Google Maps.
      </p>
    </div>
  );
}
