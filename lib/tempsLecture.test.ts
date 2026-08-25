import { describe, expect, it } from "vitest";
import { tempsLectureMinutes } from "./tempsLecture";

describe("tempsLectureMinutes", () => {
  it("compte environ 1 minute pour 200 mots", () => {
    const contenu = Array(200).fill("mot").join(" ");
    expect(tempsLectureMinutes(contenu)).toBe(1);
  });

  it("arrondit au nombre de minutes le plus proche pour un texte plus long", () => {
    const contenu = Array(500).fill("mot").join(" ");
    expect(tempsLectureMinutes(contenu)).toBe(3); // 500 / 200 = 2.5 → arrondi à 3
  });

  it("retombe à un minimum de 1 minute même pour un texte très court", () => {
    expect(tempsLectureMinutes("Quelques mots seulement.")).toBe(1);
  });

  it("ignore la syntaxe Markdown/MDX plutôt que de la compter comme des mots", () => {
    const contenu = `import Foo from "bar";\n\n## Titre\n\n[Un lien](/vers/page) et **du gras**, \`du code\`.`;
    // Mots réellement lisibles : Titre, Un, lien, et, du, gras, du, code = 8 mots < 200
    expect(tempsLectureMinutes(contenu)).toBe(1);
  });
});
