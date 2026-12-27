import Link from "next/link";
import EnTeteCategorie from "@/components/EnTeteCategorie";
import FilAriane from "@/components/FilAriane";
import ProjetsCategorie from "@/components/ProjetsCategorie";
import TitreCategorie from "@/components/TitreCategorie";
import { estPiscineEnterree } from "@/lib/piscine";
import { getProjetsParCategorie } from "@/lib/projets";

const DESCRIPTION =
  "Piscine hors-sol ou piscine enterrée : chiffrez le compromis avant de vous lancer. Les deux espaces n'ont ni les mêmes projets ni les mêmes obligations réglementaires.";

export const metadata = {
  title: "Projets piscine — Soi-même ou Pro",
  description: DESCRIPTION,
  alternates: { canonical: "/piscine" },
};

export default function PiscinePage() {
  const projets = getProjetsParCategorie("piscine");
  const projetsEnterree = projets.filter((p) => estPiscineEnterree(p.id));
  const projetsHorsSol = projets.filter((p) => !estPiscineEnterree(p.id));

  return (
    <div className="space-y-10">
      <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Projets piscine" }]} />
      <EnTeteCategorie categorie="piscine">
        <TitreCategorie
          categorie="piscine"
          texte="Projets piscine"
          niveau="h1"
          className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-slate-900 dark:text-slate-100"
        />
        <p className="mt-3 text-slate-600 dark:text-slate-400">{DESCRIPTION}</p>
        <p className="text-sm text-slate-500 mt-2 dark:text-slate-400">
          La quasi-totalité des projets piscine sont classés à risque modéré plutôt que faible : la plupart
          combinent chimie de l&apos;eau, électricité (pompe, éclairage) et parfois installation extérieure, ce
          qui laisse peu de place à l&apos;approximation.
        </p>
      </EnTeteCategorie>

      <div className="space-y-4">
        <TitreCategorie
          categorie="piscine"
          texte="Piscine hors-sol"
          niveau="h2"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100"
        />
        <ProjetsCategorie projets={projetsHorsSol} prefixeAncre="horssol-" />
      </div>

      <div className="space-y-4">
        <TitreCategorie
          categorie="piscine"
          texte="Piscine enterrée"
          niveau="h2"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100"
        />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Une piscine enterrée ou semi-enterrée est soumise à une obligation légale de
          sécurité (barrière, alarme, couverture ou abri normalisés) — voir notre{" "}
          <Link
            href="/guides/securite-piscine-loi"
            className="underline hover:text-brand-700 dark:hover:text-brand-400"
          >
            guide sur la loi piscine
          </Link>
          .
        </p>
        <ProjetsCategorie projets={projetsEnterree} prefixeAncre="enterree-" />
      </div>
    </div>
  );
}
