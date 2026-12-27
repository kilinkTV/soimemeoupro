import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Comparateur from "@/components/Comparateur";
import type { Guide } from "@/components/Comparateur";
import EnregistrerVisite from "@/components/EnregistrerVisite";
import EnTeteCategorie from "@/components/EnTeteCategorie";
import FaqSchema from "@/components/FaqSchema";
import FilAriane, { type CrumbFilAriane } from "@/components/FilAriane";
import GuideLie from "@/components/GuideLie";
import HowToSchema from "@/components/HowToSchema";
import { MDX_COMPONENTS } from "@/components/mdx/mdxComponents";
import ProjetsSimilaires from "@/components/ProjetsSimilaires";
import { getProjetParId, getTousLesProjets } from "@/lib/projets";
import { getArticleParSlug, splitArticleEnDeux } from "@/lib/articles";
import { extraireFaqMdx } from "@/lib/faq";
import { extraireEtapesMdx } from "@/lib/howTo";
import { lierPremieresOccurrencesGlossaire } from "@/lib/liensGlossaire";
import { extraireSectionsMdx } from "@/lib/tableDesMatieres";
import { CATEGORIES } from "@/lib/categories";
import { dateMajAffichee } from "@/lib/dateMaj";
import { tempsLectureMinutes } from "@/lib/tempsLecture";
import { espacesInsecables } from "@/lib/texte";

export function generateStaticParams() {
  return getTousLesProjets().map((projet) => ({ "type-projet": projet.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ "type-projet": string }> }) {
  const { "type-projet": typeProjet } = await params;
  const projet = getProjetParId(typeProjet);
  if (!projet) return {};
  const article = getArticleParSlug(typeProjet);
  const title = article?.frontmatter.seoTitle ?? article?.frontmatter.title ?? `${projet.nom} — Soi-même ou Pro`;
  const description = article?.frontmatter.seoDescription ?? article?.frontmatter.description ?? projet.description;
  return {
    title,
    description,
    // Les liens de partage ajoutent des paramètres (?q=&h=&v=&possede=...) sur cette
    // même page : la page canonique reste l'URL propre, sans quoi Google peut voir
    // chaque variante de partage comme une page distincte.
    alternates: { canonical: `/projets/${projet.id}` },
    openGraph: { title, description, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}

export default async function ProjetPage({ params }: { params: Promise<{ "type-projet": string }> }) {
  const { "type-projet": typeProjet } = await params;
  const projet = getProjetParId(typeProjet);
  const projets = getTousLesProjets();

  if (!projet) {
    notFound();
  }

  const article = getArticleParSlug(typeProjet);
  const etapes = article ? extraireEtapesMdx(article.content) : [];
  const faq = article ? extraireFaqMdx(article.content) : [];
  const [debut, fin] = article ? splitArticleEnDeux(lierPremieresOccurrencesGlossaire(article.content)) : ["", ""];
  const guides: Record<string, Guide> = article
    ? {
        [projet.id]: {
          titre: article.frontmatter.title,
          description: article.frontmatter.description,
          sections: extraireSectionsMdx(article.content),
          contenuDebut: <MDXRemote source={debut} components={MDX_COMPONENTS} />,
          contenuFin: <MDXRemote source={fin} components={MDX_COMPONENTS} />,
        },
      }
    : {};

  const categorieInfo = CATEGORIES.find((c) => c.id === projet.categorie);
  const filAriane: CrumbFilAriane[] = [
    { label: "Accueil", href: "/" },
    ...(categorieInfo ? [{ label: categorieInfo.label, href: categorieInfo.href }] : []),
    { label: article?.frontmatter.title ?? projet.nom },
  ];

  return (
    <div className="space-y-6">
      <div className="no-print">
        <FilAriane items={filAriane} />
      </div>
      <EnTeteCategorie categorie={projet.categorie} fiche>
        <h1 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          {espacesInsecables(article?.frontmatter.title ?? projet.nom)}
        </h1>
        <p className="text-lg text-slate-200">{article?.frontmatter.description ?? projet.description}</p>
        <p className="text-sm text-slate-300">
          Prix vérifiés en {dateMajAffichee()}
          {article && <> · Lecture : {tempsLectureMinutes(article.content)} min</>}
        </p>
      </EnTeteCategorie>

      <Comparateur projets={projets} projetInitialId={projet.id} verrouillerProjet guides={guides} />

      <div className="no-print space-y-8">
        <GuideLie categorie={projet.categorie} sousCategorie={projet.sous_categorie} />

        <ProjetsSimilaires projet={projet} tousLesProjets={projets} />
      </div>

      <HowToSchema nom={article?.frontmatter.title ?? projet.nom} description={article?.frontmatter.description ?? projet.description} etapes={etapes} />
      <FaqSchema items={faq} />
      <EnregistrerVisite projetId={projet.id} />
    </div>
  );
}
