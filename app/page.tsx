import Link from "next/link";
import BarreRecherche from "@/components/BarreRecherche";
import ExempleComparaison, { type ExempleProjet } from "@/components/ExempleComparaison";
import ImageProjet from "@/components/ImageProjet";
import PrixCompares from "@/components/PrixCompares";
import { apercuComparaison } from "@/lib/apercuCout";
import { getIndexRecherche, getProjetParId, getTousLesProjets } from "@/lib/projets";

// Les projets les plus affichés par Google sur le site (export Search Console du 26/09
// au 26/12/2026), dans l'ordre, parmi ceux qui ont une photo. À revoir à chaque nouvel
// export. `largeur` : largeur du JPEG source, nécessaire au srcset (lib/images.ts).
const PROJETS_DEMANDES = [
  { id: "plaquettes-de-frein", court: "Plaquettes de frein", titre: "Changer les plaquettes de frein", image: "/images/carrousel/plaquettes-de-frein.jpg", largeur: 1125 },
  { id: "installation-alarme-connectee", court: "Alarme connectée", titre: "Installer une alarme connectée", image: "/images/categories/domotique.jpg", largeur: 1600 },
  { id: "changement-batterie-velo-electrique", court: "Batterie de vélo", titre: "Changer la batterie d'un vélo électrique", image: "/images/carrousel/batterie-velo-electrique.jpg", largeur: 1127 },
  { id: "terrasse-deck", court: "Terrasse", titre: "Construire une terrasse de 10\u00a0m²", image: "/images/carrousel/terrasse-deck.jpg", largeur: 1124 },
  { id: "changement-batterie-moto", court: "Batterie de moto", titre: "Changer la batterie d'une moto", image: "/images/categories/auto.jpg", largeur: 1600 },
  { id: "installation-lave-vaisselle", court: "Lave-vaisselle", titre: "Installer un lave-vaisselle", image: "/images/categories/electromenager.jpg", largeur: 1600 },
];

// La terrasse d'abord : c'est l'exemple où l'écart entre les deux prix parle le plus.
const EXEMPLES = ["terrasse-deck", "installation-lave-vaisselle", "plaquettes-de-frein", "installation-alarme-connectee", "changement-batterie-velo-electrique"];

const ETAPES = [
  { titre: "Choisissez votre projet", detail: "Tapez-le ou prenez-le dans la liste." },
  { titre: "Cochez ce que vous avez déjà", detail: "Outils, matériel : le prix baisse au fur et à mesure." },
  { titre: "Lisez la réponse", detail: "Prix, temps, risque, et notre conseil : vous ou un pro." },
];

const CLASSES_H2 = "text-3xl font-extrabold tracking-tight lg:text-4xl";

export default function HomePage() {
  const projets: ExempleProjet[] = PROJETS_DEMANDES.flatMap(({ largeur, ...infos }) => {
    const projet = getProjetParId(infos.id);
    return projet ? [{ ...infos, largeurImage: largeur, ...apercuComparaison(projet) }] : [];
  });
  const exemples = EXEMPLES.flatMap((id) => projets.find((p) => p.id === id) ?? []);

  return (
    <div data-pleine-largeur>
      <section className="bg-slate-900 text-white">
        <div className="mx-auto grid max-w-[1920px] lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-5 px-5 py-10 sm:px-8 lg:py-20 lg:pl-[4vw] lg:pr-12 min-[1800px]:pl-[72px]">
            <h1 className="text-balance text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
              Vous le faites, ou vous appelez un pro&nbsp;?
            </h1>
            <p className="max-w-[36em] text-lg text-slate-200 lg:text-xl">
              Dites-nous votre projet. On vous montre le prix dans les deux cas, le temps qu&apos;il faut et ce
              qui peut rater.
            </p>
            <BarreRecherche index={getIndexRecherche()} grande />
          </div>
          <ImageProjet
            chemin="/images/carrousel/plaquettes-de-frein.jpg"
            largeur={1125}
            tailles="(min-width: 1024px) 50vw, 100vw"
            alt="Un mécanicien change des plaquettes de frein"
            prioritaire
            className="h-64 sm:h-80 lg:h-auto lg:min-h-[36rem]"
          />
        </div>
      </section>

      <section className="cadre space-y-5 py-12 lg:py-16">
        <h2 className={CLASSES_H2}>Essayez avec un exemple</h2>
        <ExempleComparaison exemples={exemples} />
      </section>

      <section className="bg-white dark:bg-slate-900">
        <div className="cadre space-y-8 py-12 lg:py-20">
          <h2 className={CLASSES_H2}>Comment ça marche</h2>
          <ol className="grid gap-8 md:grid-cols-3 md:gap-12">
            {ETAPES.map((etape, i) => (
              <li key={etape.titre}>
                <span aria-hidden="true" className="block text-5xl font-extrabold leading-none text-brand-600">
                  {i + 1}
                </span>
                <span className="mt-2 block text-xl font-bold lg:text-2xl">{etape.titre}</span>
                <span className="mt-1 block text-slate-600 dark:text-slate-400">{etape.detail}</span>
              </li>
            ))}
          </ol>
          <Link href="/methodologie" className="inline-block font-semibold underline underline-offset-4 hover:text-brand-700 dark:hover:text-brand-400">
            D&apos;où viennent nos prix
          </Link>
        </div>
      </section>

      <section className="cadre space-y-8 py-12 lg:py-20">
        <div className="space-y-2">
          <h2 className={CLASSES_H2}>Les projets les plus demandés</h2>
          <p className="text-slate-600 dark:text-slate-400">En orange, le choix que nous conseillons.</p>
        </div>
        <ul className="grid grid-cols-2 gap-3.5 lg:grid-cols-3 lg:gap-6">
          {projets.map((projet) => (
            <li key={projet.id}>
              <Link
                href={`/projets/${projet.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl bg-white dark:bg-slate-900"
              >
                <ImageProjet
                  chemin={projet.image}
                  largeur={projet.largeurImage}
                  tailles="(min-width: 1024px) 33vw, 50vw"
                  className="aspect-[16/10]"
                />
                <span className="flex flex-1 flex-col justify-between gap-3 p-3 sm:p-5">
                  <span className="font-bold leading-tight group-hover:underline sm:text-xl">{projet.titre}</span>
                  <PrixCompares diy={projet.diy} pro={projet.pro} diyGagnant={projet.verdict === "diy-recommande"} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/projets"
          className="inline-block rounded-md bg-slate-950 px-6 py-3.5 text-lg font-bold text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-300"
        >
          Voir les {getTousLesProjets().length} projets
        </Link>
      </section>
    </div>
  );
}
