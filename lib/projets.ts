import projetsData from "@/data/projets.json";
import type { Categorie, Projet } from "./types";
import { getToutesLesActualites } from "./actualites";
import { getToutesLesQuestionsFaq } from "./faqGenerale";
import { getTousLesTermesGlossaire } from "./glossaire";
import { getTousLesGuides } from "./guides";

const projets = projetsData as Projet[];

export function getTousLesProjets(): Projet[] {
  return projets;
}

export function getProjetParId(id: string): Projet | undefined {
  return projets.find((p) => p.id === id);
}

export function getProjetsParCategorie(categorie: Categorie): Projet[] {
  return projets.filter((p) => p.categorie === categorie);
}

// projet.id pour un projet, guide.slug pour un guide, terme.id (ancre) pour un terme
// du glossaire, question.id (ancre) pour une question de la FAQ générale, actualite.slug
// pour une actualité (résout vers une ancre #slug sur /actualites, voir hrefElement).
export type ElementRecherche =
  | { type: "projet"; id: string; nom: string; categorie: Categorie; sousCategorie: string }
  | { type: "guide"; id: string; nom: string }
  | { type: "terme"; id: string; nom: string }
  | { type: "faq"; id: string; nom: string }
  | { type: "actualite"; id: string; nom: string };

// Version allégée des projets, guides, termes de glossaire et questions FAQ (sans
// coûts/outils/vidéo/contenu) pour la recherche côté client, afin de ne pas expédier
// les ~260 Ko de data/projets.json (ni le contenu des guides) dans le bundle du
// header. sousCategorie reste une chaîne courte (ex. "Freinage") : coût négligeable
// pour le bundle, mais permet de retrouver un projet en tapant "frein" sans connaître
// son nom exact.
export function getIndexRecherche(): ElementRecherche[] {
  const indexProjets: ElementRecherche[] = projets.map((p) => ({
    type: "projet",
    id: p.id,
    nom: p.nom,
    categorie: p.categorie,
    sousCategorie: p.sous_categorie,
  }));
  const indexGuides: ElementRecherche[] = getTousLesGuides().map((g) => ({
    type: "guide",
    id: g.slug,
    nom: g.frontmatter.title,
  }));
  const indexTermes: ElementRecherche[] = getTousLesTermesGlossaire().map((t) => ({
    type: "terme",
    id: t.id,
    nom: t.terme,
  }));
  const indexFaq: ElementRecherche[] = getToutesLesQuestionsFaq().map((q) => ({
    type: "faq",
    id: q.id,
    nom: q.question,
  }));
  const indexActualites: ElementRecherche[] = getToutesLesActualites().map((a) => ({
    type: "actualite",
    id: a.slug,
    nom: a.frontmatter.title,
  }));
  return [...indexProjets, ...indexGuides, ...indexTermes, ...indexFaq, ...indexActualites];
}
