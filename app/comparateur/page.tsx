import { MDXRemote } from "next-mdx-remote/rsc";
import Comparateur from "@/components/Comparateur";
import type { Guide } from "@/components/Comparateur";
import FilAriane from "@/components/FilAriane";
import { MDX_COMPONENTS } from "@/components/mdx/mdxComponents";
import { getTousLesProjets } from "@/lib/projets";
import { getTousLesArticles, splitArticleEnDeux } from "@/lib/articles";
import { extraireSectionsMdx } from "@/lib/tableDesMatieres";

export const metadata = {
  title: "Comparateur Soi-même ou Pro",
  // Les liens partagés ajoutent des paramètres (?projet=&q=&h=...) : la page
  // canonique reste toujours /comparateur, sans quoi Google peut voir chaque
  // variante de partage comme une page distincte.
  alternates: { canonical: "/comparateur" },
};

export default function ComparateurPage() {
  const projets = getTousLesProjets();
  const articles = getTousLesArticles();

  const guides: Record<string, Guide> = Object.fromEntries(
    articles.map((article) => {
      const [debut, fin] = splitArticleEnDeux(article.content);
      return [
        article.slug,
        {
          titre: article.frontmatter.title,
          description: article.frontmatter.description,
          sections: extraireSectionsMdx(article.content),
          contenuDebut: <MDXRemote source={debut} components={MDX_COMPONENTS} />,
          contenuFin: <MDXRemote source={fin} components={MDX_COMPONENTS} />,
        },
      ];
    })
  );

  return (
    <div className="space-y-6">
      <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Comparateur" }]} />
      <div>
        <h1 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-slate-900 dark:text-slate-100">Comparateur Soi-même ou Pro</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Choisissez votre projet et renseignez vos paramètres pour obtenir une estimation chiffrée.
        </p>
      </div>
      <Comparateur projets={projets} guides={guides} />
    </div>
  );
}

