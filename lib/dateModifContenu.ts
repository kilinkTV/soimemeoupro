import { execFileSync } from "node:child_process";
import { dateMajISO } from "./dateMaj";

// Date (YYYY-MM-DD) du dernier commit ayant touché un fichier de contenu, pour le
// lastModified du sitemap : une date propre à chaque page permet à Google de repérer
// les pages vraiment modifiées, là où une date de build identique partout finit par
// être ignorée. Lue au build (export statique). Repli sur la date du build si git
// est indisponible ou si le fichier n'a encore jamais été commité.
export function dateModifContenu(cheminFichier: string): string {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", cheminFichier], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return date || dateMajISO();
  } catch {
    return dateMajISO();
  }
}
