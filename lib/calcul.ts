import type { CalculInput, CalculResultat, Fourchette, MaterielCalcule, Verdict } from "./types";

interface DecompositionCoutDIY {
  materielAAcheter: Fourchette;
  materielDetail: MaterielCalcule[];
  total: Fourchette;
}

// Décompose le coût DIY en ses composantes indépendantes. Chaque ligne de
// materiel_necessaire (outil réutilisable ou matériau/consommable du projet) est
// multipliée par la quantité du projet quand par_unite vaut true, puis exclue du total
// si l'utilisateur a coché "déjà possédé" — le coût DIY peut donc tomber à 0 si tout
// est déjà en sa possession. Le temps amateur n'est jamais valorisé en euros ici (voir
// determinerVerdict plus bas pour la raison). Le risque d'échec n'est volontairement
// pas monétisé non plus (on part du principe que le projet aboutit) : il reste affiché
// à l'utilisateur uniquement sous forme de probabilité informative (voir
// probabiliteEchec).
function calculerDecompositionDIY(input: CalculInput): DecompositionCoutDIY {
  const { projet, surface, materielDejaPossede } = input;

  // Le matériau (consommable/pièce du projet, ex. peinture, carrelage, chaîne neuve)
  // passe avant les outils (équipement réutilisable) : c'est l'élément central du
  // projet, il doit apparaître en premier dans la liste affichée à l'utilisateur.
  const materielOrdonne = [...projet.materiel_necessaire].sort(
    (a, b) => Number(a.type !== "materiau") - Number(b.type !== "materiau")
  );

  const materielDetail: MaterielCalcule[] = materielOrdonne.map((item) => {
    const facteur = item.par_unite ? surface : 1;
    return {
      nom: item.nom,
      type: item.type,
      coutMin: item.prix_min * facteur,
      coutMax: item.prix_max * facteur,
    };
  });

  const materielAAcheter = materielDetail.reduce<Fourchette>(
    (total, item) => {
      if (materielDejaPossede.has(item.nom)) return total;
      return { min: total.min + item.coutMin, max: total.max + item.coutMax };
    },
    { min: 0, max: 0 }
  );

  return {
    materielAAcheter,
    materielDetail,
    total: materielAAcheter,
  };
}

function calculerCoutTotalPro(input: CalculInput): Fourchette {
  const { projet, surface } = input;
  const forfaitMin = projet.cout_pro_forfait_min ?? 0;
  // Un artisan ne facture pas en pur prorata linéaire sur une petite quantité : il y a
  // un plancher (déplacement, installation de chantier, temps incompressible), d'où le
  // `Math.max` avec `cout_pro_forfait_min` quand il est renseigné. Au-delà de ce
  // plancher, le prorata linéaire reste l'approximation retenue (les vraies grilles
  // pro sont aussi dégressives sur les grandes surfaces, mais cette dégressivité varie
  // trop d'un corps de métier à l'autre pour être généralisée sans devis réels par
  // projet — voir le README).
  return {
    min: Math.max(projet.cout_pro_unite.min * surface, forfaitMin),
    max: Math.max(projet.cout_pro_unite.max * surface, forfaitMin),
  };
}

function milieu(f: Fourchette): number {
  return (f.min + f.max) / 2;
}

// Le temps amateur n'est jamais valorisé en euros (voir calculerDecompositionDIY) :
// personne ne bricole en se facturant un taux horaire à soi-même, ce champ n'a donc
// plus lieu d'exister dans le calcul (retiré en août 2026 après retour utilisateur).
// Le verdict compare donc directement les deux coûts en euros.
function determinerVerdict(economieMid: number, forcerProRecommande: boolean): Verdict {
  if (forcerProRecommande) {
    return "pro-recommande";
  }
  if (economieMid < 0) {
    return "pro-recommande";
  }
  return "diy-recommande";
}

export function calculerComparaison(input: CalculInput): CalculResultat {
  const { projet, surface, niveau } = input;

  const tempsProEstimeHeures = projet.temps_pro_heures_par_unite * surface;
  const tempsAmateurEstimeHeures = tempsProEstimeHeures * projet.facteur_temps_amateur[niveau];
  const probabiliteEchec = projet.facteur_risque_reprise[niveau];

  const decompositionDIY = calculerDecompositionDIY(input);
  const coutTotalDIY = decompositionDIY.total;
  const coutTotalPro = calculerCoutTotalPro(input);

  const economie: Fourchette = {
    min: coutTotalPro.min - coutTotalDIY.max,
    max: coutTotalPro.max - coutTotalDIY.min,
  };

  const verdict = determinerVerdict(milieu(economie), projet.verdict_pro_force === true);

  // Affiché dès que du texte existe, indépendamment de niveau_risque : ce dernier mesure la
  // difficulté/le risque d'échec du geste, pas si une consigne réglementaire s'applique (ex.
  // interdiction de jeter l'huile usagée sur une vidange par ailleurs "faible" à réaliser).
  // Restreindre l'affichage à moyen/eleve masquait silencieusement 33 avertissements pourtant
  // rédigés pour des projets "faible" (bug trouvé lors de l'audit de faisabilité DIY, août 2026).
  const avertissementSecurite = projet.avertissement_reglementaire;

  return {
    coutTotalDIY,
    coutTotalPro,
    economie,
    coutMaterielAAcheter: decompositionDIY.materielAAcheter,
    materielDetail: decompositionDIY.materielDetail,
    tempsProEstimeHeures,
    tempsAmateurEstimeHeures,
    tempsPerduSupplementaireHeures: tempsAmateurEstimeHeures - tempsProEstimeHeures,
    probabiliteEchec,
    verdict,
    avertissementSecurite,
  };
}
