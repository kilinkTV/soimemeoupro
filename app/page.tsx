import Link from "next/link";
import BarreRecherche from "@/components/BarreRecherche";
import ExempleComparaison, { type ExempleProjet } from "@/components/ExempleComparaison";
import ImageProjet from "@/components/ImageProjet";
import PrixCompares from "@/components/PrixCompares";
import { apercuComparaison } from "@/lib/apercuCout";
import { PHOTO_PAR_PROJET } from "@/lib/photos";
import { getIndexRecherche, getProjetParId, getTousLesProjets } from "@/lib/projets";

// Les six projets les plus affichés par Google sur le site (export Search Console du
// 26/09 au 26/12/2026). À revoir à chaque nouvel export. Seuls ceux dont une photo montre
// vraiment le projet en ont une (lib/photos.ts) : ils passent en premier.
const PROJETS_DEMANDES = [
  { id: "plaquettes-de-frein", titre: "Changer les plaquettes de frein" },
  { id: "changement-batterie-velo-electrique", titre: "Changer la batterie d'un vélo électrique" },
  { id: "terrasse-deck", titre: "Construire une terrasse de 10\u00a0m²" },
  { id: "installation-alarme-connectee", titre: "Installer une alarme connectée" },
  { id: "changement-batterie-moto", titre: "Changer la batterie d'une moto" },
  { id: "installation-lave-vaisselle", titre: "Installer un lave-vaisselle" },
];

// La terrasse d'abord : c'est l'exemple où l'écart entre les deux prix parle le plus.
// Chaque exemple doit avoir une photo dans lib/photos.ts.
const EXEMPLES = [
  { id: "terrasse-deck", court: "Terrasse", titre: "Construire une terrasse de 10\u00a0m²" },
  { id: "plaquettes-de-frein", court: "Plaquettes de frein", titre: "Changer les plaquettes de frein" },
  { id: "installation-thermostat-connecte", court: "Thermostat connecté", titre: "Installer un thermostat connecté" },
  { id: "changement-batterie-velo-electrique", court: "Batterie de vélo", titre: "Changer la batterie d'un vélo électrique" },
  { id: "vidange-huile-moteur", court: "Vidange", titre: "Faire la vidange de sa voiture" },
];

const ETAPES = [
  { titre: "Choisissez votre projet", detail: "Tapez-le ou prenez-le dans la liste." },
  { titre: "Cochez ce que vous avez déjà", detail: "Outils, matériel : le prix baisse au fur et à mesure." },
  { titre: "Lisez la réponse", detail: "Prix, temps, risque, et notre conseil : vous ou un pro." },
];

const CLASSES_H2 = "text-3xl font-extrabold tracking-tight lg:text-4xl";

export default function HomePage() {
  const projets = PROJETS_DEMANDES.flatMap((infos) => {
    const projet = getProjetParId(infos.id);
    return projet ? [{ ...infos, photo: PHOTO_PAR_PROJET[infos.id], ...apercuComparaison(projet) }] : [];
  });
  const exemples: ExempleProjet[] = EXEMPLES.flatMap((infos) => {
    const projet = getProjetParId(infos.id);
    const photo = PHOTO_PAR_PROJET[infos.id];
    return projet && photo ? [{ ...infos, photo, ...apercuComparaison(projet) }] : [];
  });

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
        <ul className="grid gap-3.5 sm:grid-cols-3 lg:gap-6">
          {projets.map((projet) => (
            <li key={projet.id}>
              <Link
                href={`/projets/${projet.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl bg-white dark:bg-slate-900"
              >
                {projet.photo && (
                  <ImageProjet
                    chemin={projet.photo.chemin}
                    largeur={projet.photo.largeur}
                    tailles="(min-width: 640px) 33vw, 100vw"
                    className="aspect-[2/1] sm:aspect-[16/10]"
                  />
                )}
                <span className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                  <span className="text-lg font-bold leading-tight group-hover:underline lg:text-xl">{projet.titre}</span>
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
