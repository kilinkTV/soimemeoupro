import type { MetadataRoute } from "next";
import { getTousLesProjets } from "@/lib/projets";
import { getTousLesSlugsGuides } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";
import { dateMajISO } from "@/lib/dateMaj";
import { dateModifContenu } from "@/lib/dateModifContenu";

// Date de dernier build/déploiement (même source que "Prix vérifiés en ..." affiché
// sur les fiches projet, voir lib/dateMaj.ts) : à défaut de date de modification réelle
// par page, c'est le signal le plus honnête qu'on puisse donner aux moteurs de
// recherche pour prioriser le recrawl, plutôt que de laisser lastModified absent.
const DERNIERE_MAJ = dateMajISO();

// Requis par l'export statique (output: "export") : ce fichier ne dépend
// d'aucune donnée de requête, donc génération statique explicite.
export const dynamic = "force-static";

const CATEGORIES = [
  "auto",
  "maison",
  "jardin",
  "electromenager",
  "velo",
  "piscine",
  "domotique",
  "ameublement",
  "electricite",
  "plomberie",
  "energie",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pagesStatiques: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, priority: 1, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/comparateur`, priority: 0.9, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/projets`, priority: 0.8, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/guides`, priority: 0.6, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/actualites`, priority: 0.6, changeFrequency: "weekly", lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/glossaire`, priority: 0.5, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/faq`, priority: 0.5, lastModified: DERNIERE_MAJ },
    ...CATEGORIES.map((categorie) => ({
      url: `${SITE_URL}/${categorie}`,
      priority: 0.8,
      lastModified: DERNIERE_MAJ,
    })),
    { url: `${SITE_URL}/methodologie`, priority: 0.5, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/a-propos`, priority: 0.4, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/accessibilite`, priority: 0.3, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/mentions-legales`, priority: 0.2, lastModified: DERNIERE_MAJ },
    { url: `${SITE_URL}/politique-de-confidentialite`, priority: 0.2, lastModified: DERNIERE_MAJ },
  ];

  const pagesProjets: MetadataRoute.Sitemap = getTousLesProjets().map((projet) => ({
    url: `${SITE_URL}/projets/${projet.id}`,
    priority: 0.8,
    lastModified: dateModifContenu(`content/articles/${projet.id}.mdx`),
  }));

  const pagesGuides: MetadataRoute.Sitemap = getTousLesSlugsGuides().map((slug) => ({
    url: `${SITE_URL}/guides/${slug}`,
    priority: 0.6,
    lastModified: dateModifContenu(`content/guides/${slug}.mdx`),
  }));

  return [...pagesStatiques, ...pagesProjets, ...pagesGuides];
}
