import Link from "next/link";
import EnTeteCategorie from "@/components/EnTeteCategorie";
import FilAriane from "@/components/FilAriane";
import ProjetsCategorie from "@/components/ProjetsCategorie";
import TitreCategorie from "@/components/TitreCategorie";
import { getProjetsParCategorie } from "@/lib/projets";

const DESCRIPTION =
  "Entretien et réparation courants d'une voiture ou d'une moto : chiffrez le compromis avant de vous lancer, et repérez les cas où la sécurité impose de passer par un professionnel.";

export const metadata = {
  title: "Projets auto & moto — Soi-même ou Pro",
  description: DESCRIPTION,
  alternates: { canonical: "/auto" },
};

export default function AutoPage() {
  const projets = getProjetsParCategorie("auto");

  return (
    <div className="space-y-6">
      <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Projets auto & moto" }]} />
      <EnTeteCategorie categorie="auto">
        <TitreCategorie
          categorie="auto"
          texte="Projets auto & moto"
          niveau="h1"
          className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-slate-900 dark:text-slate-100"
        />
        <p className="mt-3 text-slate-600 dark:text-slate-400">{DESCRIPTION}</p>
        <p className="text-sm text-slate-500 mt-2 dark:text-slate-400">
          Aucun projet de cette catégorie n&apos;est classé à risque élevé dans notre méthodologie, mais la
          répartition n&apos;est pas homogène pour autant : l&apos;entretien courant (fluides, filtres,
          ampoules) se prête bien au DIY, tandis que le freinage et la direction/suspension touchent
          directement à la sécurité active du véhicule. Sur ces deux dernières familles, une reprise par un
          professionnel après votre intervention — ou un contrôle avant remise en circulation — reste un
          réflexe raisonnable en cas de doute, plus que sur le reste de la catégorie. Après une vidange faite
          soi-même, voir aussi notre{" "}
          <Link
            href="/guides/huile-vidange-usagee-que-faire"
            className="underline hover:text-brand-700 dark:hover:text-brand-400"
          >
            guide sur l&apos;huile usagée
          </Link>
          .
        </p>
      </EnTeteCategorie>
      <ProjetsCategorie projets={projets} />
    </div>
  );
}
