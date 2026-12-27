import Link from "next/link";
import type { Projet } from "@/lib/types";
import { nomAffiche } from "@/lib/nomAffiche";
import { RISQUE_LABELS } from "@/lib/risque";
import { LABEL_PAR_CATEGORIE } from "@/lib/categories";
import { apercuComparaison } from "@/lib/apercuCout";
import { slugifier } from "@/lib/slugifier";
import BoutonFavori from "./BoutonFavori";
import PrixCompares from "./PrixCompares";

// Regroupe par sous-catégorie en conservant l'ordre de première apparition dans le
// tableau (les projets sont déjà globalement ordonnés de façon cohérente par thème).
function grouperParSousCategorie(projets: Projet[]): [string, Projet[]][] {
  const groupes = new Map<string, Projet[]>();
  for (const projet of projets) {
    const liste = groupes.get(projet.sous_categorie) ?? [];
    liste.push(projet);
    groupes.set(projet.sous_categorie, liste);
  }
  return Array.from(groupes.entries());
}

export function GrilleProjets({
  projets,
  afficherCategorie = false,
}: {
  projets: Projet[];
  // À activer quand la grille mélange des projets de plusieurs catégories (ex. historique,
  // "petits budgets" en page d'accueil) : sans ce repère, impossible de savoir à quelle
  // catégorie appartient un projet. Inutile sur les pages déjà groupées par catégorie.
  afficherCategorie?: boolean;
}) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {projets.map((projet) => {
        const { diy, pro, verdict } = apercuComparaison(projet);
        const diyGagnant = verdict === "diy-recommande";
        return (
          <li key={projet.id}>
            <Link
              href={`/projets/${projet.id}`}
              className="group flex h-full flex-col gap-3 rounded-xl bg-white p-5 outline outline-1 outline-slate-200 transition-colors hover:outline-2 hover:outline-brand-600 dark:bg-slate-900 dark:outline-slate-800"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-lg font-bold leading-tight text-slate-950 dark:text-slate-100">{nomAffiche(projet)}</p>
                <BoutonFavori projetId={projet.id} />
              </div>
              <p className="flex-1 text-sm text-slate-600 dark:text-slate-400">{projet.description}</p>
              <PrixCompares diy={diy} pro={pro} diyGagnant={diyGagnant} />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {afficherCategorie && <>{LABEL_PAR_CATEGORIE[projet.categorie]} · </>}
                {RISQUE_LABELS[projet.niveau_risque].label}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SousCategories({
  groupes,
  prefixeAncre = "",
  TitreSousCategorie = "h3",
}: {
  groupes: [string, Projet[]][];
  prefixeAncre?: string;
  TitreSousCategorie?: "h3" | "h4";
}) {
  if (groupes.length < 2) return <GrilleProjets projets={groupes.flatMap(([, p]) => p)} />;

  return (
    <div className="space-y-6">
      <nav aria-label="Sous-catégories" className="flex flex-wrap gap-2">
        {groupes.map(([sousCategorie, projetsGroupe]) => (
          <a
            key={sousCategorie}
            href={`#${prefixeAncre}${slugifier(sousCategorie)}`}
            className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-brand-700 dark:hover:text-brand-400"
          >
            {sousCategorie} ({projetsGroupe.length})
          </a>
        ))}
      </nav>

      {groupes.map(([sousCategorie, projetsGroupe]) => (
        <div key={sousCategorie} className="space-y-3">
          <TitreSousCategorie
            id={`${prefixeAncre}${slugifier(sousCategorie)}`}
            className="scroll-mt-24 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            {sousCategorie}
            <span className="ml-2 font-normal normal-case text-slate-500 dark:text-slate-400">
              ({projetsGroupe.length})
            </span>
          </TitreSousCategorie>
          <GrilleProjets projets={projetsGroupe} />
        </div>
      ))}
    </div>
  );
}

export default function ListeProjets({
  projets,
  grouper = true,
  titreNiveau = "h2",
  prefixeAncre = "",
}: {
  projets: Projet[];
  grouper?: boolean;
  titreNiveau?: "h2" | "h3";
  // Utile quand deux ListeProjets distincts (ex. deux espaces d'une même catégorie)
  // partagent des noms de sous-catégorie identiques : évite des id d'ancre dupliqués.
  prefixeAncre?: string;
}) {
  if (!grouper) return <GrilleProjets projets={projets} />;

  const groupes = grouperParSousCategorie(projets);

  // En dessous de 2 sous-catégories, un découpage n'apporte rien : on garde une grille simple.
  if (groupes.length < 2) return <GrilleProjets projets={projets} />;

  const groupesMoto = groupes.filter(([sousCategorie]) => sousCategorie === "Moto");
  const groupesAutres = groupes.filter(([sousCategorie]) => sousCategorie !== "Moto");

  // Catégorie Auto & Moto : on sépare nettement les projets voiture des projets moto,
  // plutôt que de les mélanger dans une même liste de sous-catégories.
  if (groupesMoto.length > 0 && groupesAutres.length > 0) {
    const TitreGroupe = titreNiveau;
    const titreSousCategorie = titreNiveau === "h2" ? "h3" : "h4";
    return (
      <div className="space-y-10">
        <div className="space-y-4">
          <TitreGroupe className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">Auto</TitreGroupe>
          <SousCategories groupes={groupesAutres} prefixeAncre="auto-" TitreSousCategorie={titreSousCategorie} />
        </div>
        <div className="space-y-4">
          <TitreGroupe className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">Moto</TitreGroupe>
          <SousCategories groupes={groupesMoto} prefixeAncre="moto-" TitreSousCategorie={titreSousCategorie} />
        </div>
      </div>
    );
  }

  return <SousCategories groupes={groupes} prefixeAncre={prefixeAncre} />;
}
