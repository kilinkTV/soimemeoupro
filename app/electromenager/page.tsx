import Link from "next/link";
import EnTeteCategorie from "@/components/EnTeteCategorie";
import FilAriane from "@/components/FilAriane";
import ProjetsCategorie from "@/components/ProjetsCategorie";
import TitreCategorie from "@/components/TitreCategorie";
import { getProjetsParCategorie } from "@/lib/projets";

const DESCRIPTION =
  "Installation et petites réparations d'appareils électriques : chiffrez le compromis avant de vous lancer.";

export const metadata = {
  title: "Projets électroménager — Soi-même ou Pro",
  description: DESCRIPTION,
  alternates: { canonical: "/electromenager" },
};

export default function ElectromenagerPage() {
  const projets = getProjetsParCategorie("electromenager");

  return (
    <div className="space-y-6">
      <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Projets électroménager" }]} />
      <EnTeteCategorie categorie="electromenager">
        <TitreCategorie
          categorie="electromenager"
          texte="Projets électroménager"
          niveau="h1"
          className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-slate-900 dark:text-slate-100"
        />
        <p className="mt-3 text-slate-600 dark:text-slate-400">{DESCRIPTION}</p>
        <p className="text-sm text-slate-500 mt-2 dark:text-slate-400">
          Aucun projet de cette catégorie n&apos;est classé à risque élevé : la plupart combinent simplement
          électricité et eau (lave-linge, lave-vaisselle), ce qui justifie de toujours débrancher l&apos;appareil
          avant d&apos;intervenir. Le remplacement d&apos;un appareil laisse souvent l&apos;ancien sur les bras — sa
          reprise par le magasin est gratuite et obligatoire dans la plupart des cas, voir notre{" "}
          <Link href="/guides/deee-recyclage-electromenager" className="underline hover:text-brand-700 dark:hover:text-brand-400">
            guide sur la reprise des vieux appareils
          </Link>
          .
        </p>
      </EnTeteCategorie>
      <ProjetsCategorie projets={projets} />
    </div>
  );
}
