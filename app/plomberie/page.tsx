import Link from "next/link";
import EnTeteCategorie from "@/components/EnTeteCategorie";
import FilAriane from "@/components/FilAriane";
import ProjetsCategorie from "@/components/ProjetsCategorie";
import TitreCategorie from "@/components/TitreCategorie";
import { getProjetsParCategorie } from "@/lib/projets";

const DESCRIPTION =
  "Réparations et installations courantes de plomberie : chiffrez le compromis avant de vous lancer, en particulier quand une fuite ou un raccordement est en jeu.";

export const metadata = {
  title: "Projets plomberie — Soi-même ou Pro",
  description: DESCRIPTION,
  alternates: { canonical: "/plomberie" },
};

export default function PlomberiePage() {
  const projets = getProjetsParCategorie("plomberie");

  return (
    <div className="space-y-6">
      <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Projets plomberie" }]} />
      <EnTeteCategorie categorie="plomberie">
        <TitreCategorie
          categorie="plomberie"
          texte="Projets plomberie"
          niveau="h1"
          className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-slate-900 dark:text-slate-100"
        />
        <p className="mt-3 text-slate-600 dark:text-slate-400">{DESCRIPTION}</p>
        <p className="text-sm text-slate-500 mt-2 dark:text-slate-400">
          Presque toutes les fiches de cette catégorie comportent un avertissement à lire avant de commencer,
          sans qu&apos;aucune ne soit classée à risque élevé — le principal danger est moins l&apos;intervention
          elle-même que ses conséquences en cas d&apos;oubli. Raccorder un chauffe-eau, un adoucisseur ou un
          arrosage automatique impose une protection contre les retours d&apos;eau vers le réseau public, une
          obligation souvent ignorée en DIY et détaillée dans notre{" "}
          <Link href="/guides/disconnecteur-clapet-anti-retour-obligatoire" className="underline hover:text-brand-700 dark:hover:text-brand-400">
            guide sur le clapet anti-retour et le disconnecteur
          </Link>
          .
        </p>
      </EnTeteCategorie>
      <ProjetsCategorie projets={projets} />
    </div>
  );
}
