const MOTS_PAR_MINUTE = 200;

// Estime le temps de lecture d'un article MDX à partir de son contenu brut : retire la
// syntaxe Markdown/MDX (titres, liens, gras, imports JSX...) avant de compter les mots,
// pour ne pas gonfler le compte avec de la ponctuation ou du balisage. Vitesse de
// lecture moyenne en français ~200 mots/minute (repère courant pour un lecteur adulte,
// pas une valeur mesurée sur ce site faute de données d'usage réelles).
export function tempsLectureMinutes(contenuMdx: string): number {
  const texteBrut = contenuMdx
    .replace(/```[\s\S]*?```/g, " ") // blocs de code
    .replace(/^import .+$/gm, " ") // imports MDX
    .replace(/<[^>]+>/g, " ") // balises JSX/HTML
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // liens markdown : garde le texte visible
    .replace(/[#>*_`~-]/g, " "); // marqueurs Markdown restants

  const nombreMots = texteBrut.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(nombreMots / MOTS_PAR_MINUTE));
}
