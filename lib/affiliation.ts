import type { Categorie } from "@/lib/types";

// Les noms de `materiel_necessaire` sont écrits pour être lus dans la liste "Matériel
// nécessaire" (précis, avec leurs qualificatifs entre parenthèses ou en fin de phrase :
// "(optionnel)", "(recommandé)", "(si nécessaire)", "adapté au véhicule"...), mais ces
// qualificatifs n'ont rien à faire dans une recherche sur un site marchand — ils
// produisent des résultats vides ou bizarres. On nettoie donc la requête envoyée aux
// marchands sans toucher au texte affiché à l'utilisateur (qui reste `item.nom` tel
// quel dans ResultatComparatif.tsx/ProduitsPopulaires.tsx).
export function nomPourRecherche(nom: string): string {
  // Note : pas de \b en fin de motif ici — après une lettre accentuée comme "é", \b ne
  // détecte pas de frontière de mot en JS (\b se base sur \w, qui ignore les accents),
  // donc "... adapté" en toute fin de chaîne ne matchait pas avec un \b final. Comme .*$
  // consomme de toute façon jusqu'à la fin, la frontière n'est pas nécessaire.
  return nom
    .replace(/\s*\([^)]*\)/g, "") // tout le contenu entre parenthèses
    .replace(/\s+adapté(e|es|s)?.*$/i, "") // "adapté(e)(s) ..." et ce qui suit
    .replace(/\s+si nécessaire.*$/i, "") // "si nécessaire" hors parenthèses
    .replace(/\s+selon\s+.*$/i, "") // "selon la marque/le modèle/..." hors parenthèses
    .trim();
}

const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG;
const DECATHLON_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_DECATHLON_AFFILIATE_PREFIX;
const ALLTRICKS_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_ALLTRICKS_AFFILIATE_PREFIX;
const NORAUTO_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_NORAUTO_AFFILIATE_PREFIX;
const CONFORAMA_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_CONFORAMA_AFFILIATE_PREFIX;
const CDISCOUNT_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_CDISCOUNT_AFFILIATE_PREFIX;
const ELECTRODEPOT_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_ELECTRODEPOT_AFFILIATE_PREFIX;
const ALARME_PISCINE_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_ALARME_PISCINE_AFFILIATE_PREFIX;
const IMOU_AFFILIATE_PREFIX = process.env.NEXT_PUBLIC_IMOU_AFFILIATE_PREFIX;

export function lienAmazon(recherche: string): string {
  const params = new URLSearchParams({ k: nomPourRecherche(recherche) });
  if (AMAZON_TAG) {
    params.set("tag", AMAZON_TAG);
  }
  return `https://www.amazon.fr/s?${params.toString()}`;
}

// Decathlon est pertinent uniquement pour l'outillage vélo (leur programme d'affiliation
// passe par Awin) : à n'appeler que pour les projets de catégorie "velo", pas pour
// l'outillage générique. Non utilisé actuellement dans `marchandsCategoriels` (Decathlon
// n'a aucun programme d'affiliation actif sur Awin, voir plus bas — remplacé par
// Alltricks) ; fonction gardée prête à être rebranchée si un programme redevient
// disponible.
export function lienDecathlon(recherche: string): string {
  const cible = `https://www.decathlon.fr/search?Ntt=${encodeURIComponent(nomPourRecherche(recherche))}`;
  if (DECATHLON_AFFILIATE_PREFIX) {
    return `${DECATHLON_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Alltricks est le spécialiste vélo (VTT, route, pièces, accessoires) trouvé sur
// Effiliation ou Awin (le réseau exact n'a pas d'importance ici, même mécanique de
// préfixe), demande d'affiliation en cours septembre 2026 — devient le spécialiste de
// la catégorie Vélo, à la place de Decathlon (indisponible). URL de recherche vérifiée
// manuellement : /Acheter/<requête, espaces en "+">.
export function lienAlltricks(recherche: string): string {
  const cible = `https://www.alltricks.fr/Acheter/${encodeURIComponent(nomPourRecherche(recherche)).replace(/%20/g, "+")}`;
  if (ALLTRICKS_AFFILIATE_PREFIX) {
    return `${ALLTRICKS_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Norauto est pertinent uniquement pour la catégorie Auto & Moto (leur programme
// d'affiliation passe par le réseau Effiliation, même mécanique de préfixe que
// Decathlon) : à n'appeler que pour les projets de catégorie "auto".
// Contrairement à Decathlon, l'URL de recherche exacte de norauto.fr n'a pas pu
// être vérifiée (le site bloque les navigateurs automatisés y compris pour une simple
// visite, avant même toute tentative de scraping) : en attendant la configuration du
// préfixe d'affiliation, on retombe donc sur la page d'accueil plutôt que de deviner une
// URL de recherche qui pourrait ne pas fonctionner. Une fois le compte Effiliation
// approuvé, leur outil de génération de liens donnera l'URL de recherche exacte à
// utiliser ici.
export function lienNorauto(): string {
  const cible = "https://www.norauto.fr/";
  if (NORAUTO_AFFILIATE_PREFIX) {
    return `${NORAUTO_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Conforama est pertinent uniquement pour l'Ameublement (leur programme d'affiliation
// passe par Awin). URL de recherche vérifiée manuellement : /recherche-conforama/<requête>.
export function lienConforama(recherche: string): string {
  const cible = `https://www.conforama.fr/recherche-conforama/${encodeURIComponent(nomPourRecherche(recherche))}`;
  if (CONFORAMA_AFFILIATE_PREFIX) {
    return `${CONFORAMA_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Cdiscount est un marchand généraliste (comme Amazon) : on ne l'affiche que sur les
// catégories qui n'ont pas déjà un marchand spécialisé plus pertinent (Auto, servi par
// Norauto ; Électroménager/Domotique, servies par Electrodepot ; Vélo, servi par
// Alltricks), pour servir de filet sur toutes les autres sans surcharger les pages avec
// des liens redondants. Leur
// programme d'affiliation passe par Awin. URL de recherche vérifiée manuellement :
// /search/10/<requête, espaces en "+">.html.
export function lienCdiscount(recherche: string): string {
  const cible = `https://www.cdiscount.com/search/10/${encodeURIComponent(nomPourRecherche(recherche)).replace(/%20/g, "+")}.html`;
  if (CDISCOUNT_AFFILIATE_PREFIX) {
    return `${CDISCOUNT_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Electrodepot est pertinent pour l'Électroménager et la Domotique (généraliste
// discount, trouvé sur Effiliation, demande d'affiliation en cours septembre 2026 —
// remplace Boulanger/Darty, indisponibles). URL de recherche vérifiée manuellement
// (moteur Magento) : /catalogsearch/result/?q=<requête>.
export function lienElectrodepot(recherche: string): string {
  const cible = `https://www.electrodepot.fr/catalogsearch/result/?q=${encodeURIComponent(nomPourRecherche(recherche))}`;
  if (ELECTRODEPOT_AFFILIATE_PREFIX) {
    return `${ELECTRODEPOT_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Alarme-piscine.com — spécialiste des 4 dispositifs de sécurité piscine reconnus par
// la loi n° 2003-9 (alarme, barrière, bâche/couverture, abri/volet), trouvé sur
// Effiliation, demande d'affiliation en cours septembre 2026. Affiché en priorité (voir
// `marchandPrioritaire` plus bas — pas sur toute la catégorie Piscine, seulement sur les
// articles précis listés dans `PRODUIT_ALARME_PISCINE_PAR_PROJET`, leur catalogue étant
// spécialisé sécurité et pas de l'équipement piscine générique). URL de recherche
// vérifiée manuellement (moteur PrestaShop) : /recherche?controller=search&s=<requête>.
export function lienAlarmePiscine(recherche: string): string {
  const cible = `https://www.alarme-piscine.com/recherche?controller=search&s=${encodeURIComponent(nomPourRecherche(recherche))}`;
  if (ALARME_PISCINE_AFFILIATE_PREFIX) {
    return `${ALARME_PISCINE_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Imou (marque grand public de Dahua Technology, spécialisée caméras/portiers vidéo/
// alarme connectée) — invitation directe du marchand sur Awin (approbation immédiate,
// pas de candidature à valider), commission meilleure que les autres marchands Awin
// donc affiché en priorité (voir `marchandPrioritaire` plus bas — pas sur toute une
// catégorie, seulement sur les articles précis où Imou a un vrai produit, cf.
// `PRODUIT_IMOU_PAR_PROJET`). Contrairement aux autres marchands Awin ci-dessus, leur
// préfixe de redirection utilise le paramètre `ued=` et non `p=` (vérifié via leur Link
// Builder, août 2026) — sans incidence ici puisque le préfixe complet (avec son
// paramètre) vient tel quel de la variable d'env.
export function lienImou(recherche: string): string {
  const cible = `https://store.imou.com/search?q=${encodeURIComponent(nomPourRecherche(recherche))}`;
  if (IMOU_AFFILIATE_PREFIX) {
    return `${IMOU_AFFILIATE_PREFIX}${encodeURIComponent(cible)}`;
  }
  return cible;
}

// Catalogue Imou vérifié manuellement sur store.imou.com (menus Sécurité intérieure/
// extérieure, Protection d'entrée, Domotique, août 2026) : caméras, sonnettes vidéo,
// alarme + capteurs d'ouverture, vannes thermostatiques de radiateur, prises intelligentes.
// Pas d'outillage générique (perceuse, chevilles...), et absents de leur catalogue malgré
// leur présence côté site : éclairage connecté, volet roulant connecté, programmateur
// d'arrosage, thermostat connecté "classique" (type Netatmo/Nest — seule la vanne
// thermostatique de radiateur existe chez Imou, un produit différent), serrure connectée.
// On associe donc Imou à l'article précis (pas au projet entier : un projet Domotique
// mélange le produit connecté avec de l'outillage générique — perceuse, tournevis,
// chevilles... — qu'Imou ne vend pas) via son nom exact tel qu'il apparaît dans
// `materiel_necessaire` (data/projets.json). Couplage fragile aux textes de ce fichier
// (à resynchroniser si un de ces libellés est reformulé), mais nécessaire pour éviter
// d'afficher Imou sur une recherche d'outillage qui renverrait des résultats vides/
// hors-sujet sur leur site.
const PRODUIT_IMOU_PAR_PROJET: Record<string, string> = {
  "installation-camera-surveillance-connectee": "caméra connectée",
  "installation-sonnette-connectee": "sonnette connectée",
  "installation-alarme-connectee": "kit alarme connectée (centrale + capteurs)",
  "installation-detecteur-ouverture-connecte": "détecteur d'ouverture connecté (aimant + capteur)",
  "installation-tetes-thermostatiques-connectees":
    "tête thermostatique connectée adaptée au raccord (M30x1,5 le plus courant)",
  "installation-prises-interrupteurs-connectes": "prise ou interrupteur connecté",
};

// Catalogue sécurité piscine d'alarme-piscine.com vérifié manuellement (recherche sur
// alarme-piscine.com, septembre 2026) : alarmes homologuées NF P90-307, barrières NF
// P90-306, volets roulants de piscine. On associe donc chacun de ces 3 articles précis
// (pas toute la catégorie Piscine, qui contient aussi de l'équipement générique —
// pompe, liner, éclairage... — hors du rayon de ce marchand) via son nom exact tel qu'il
// apparaît dans `materiel_necessaire` (data/projets.json). Même couplage fragile aux
// textes de ce fichier que PRODUIT_IMOU_PAR_PROJET ci-dessus.
const PRODUIT_ALARME_PISCINE_PAR_PROJET: Record<string, string> = {
  "alarme-piscine-enterree": "alarme de piscine homologuée NF P90-307",
  "barriere-securite-piscine-enterree": "kit barrière de sécurité NF P90-306 (panneaux + portillon)",
  "installation-volet-roulant-piscine": "volet roulant piscine (kit)",
};

// Marchand à afficher avant tous les autres (y compris Amazon) pour un article
// donné d'un projet — Imou (domotique, meilleure commission que les autres marchands
// Awin) et alarme-piscine.com (sécurité piscine, spécialiste plus pertinent qu'un
// généraliste), sur les seuls articles listés dans les deux maps ci-dessus.
// `null` si aucun marchand prioritaire ne s'applique à cet article.
export function marchandPrioritaire(projetId: string, recherche: string): { marchand: Marchand; href: string } | null {
  if (PRODUIT_IMOU_PAR_PROJET[projetId] === recherche) {
    return { marchand: "imou", href: lienImou(recherche) };
  }
  if (PRODUIT_ALARME_PISCINE_PAR_PROJET[projetId] === recherche) {
    return { marchand: "alarme-piscine", href: lienAlarmePiscine(recherche) };
  }
  return null;
}

export type Marchand =
  | "amazon"
  | "decathlon"
  | "norauto"
  | "conforama"
  | "cdiscount"
  | "electrodepot"
  | "alltricks"
  | "alarme-piscine"
  | "imou";

// On n'a pas le droit de redistribuer les logos de ces marchands en tant que fichiers
// du site (marques déposées) ; on affiche donc leur favicon public à la volée via le
// service favicon de Google, ce qui identifie visuellement chaque marchand sans copier
// leurs assets.
export const MARCHANDS: Record<Marchand, { nom: string; domaine: string }> = {
  amazon: { nom: "Amazon", domaine: "amazon.fr" },
  decathlon: { nom: "Decathlon", domaine: "decathlon.fr" },
  norauto: { nom: "Norauto", domaine: "norauto.fr" },
  conforama: { nom: "Conforama", domaine: "conforama.fr" },
  cdiscount: { nom: "Cdiscount", domaine: "cdiscount.com" },
  electrodepot: { nom: "Electro Dépôt", domaine: "electrodepot.fr" },
  alltricks: { nom: "Alltricks", domaine: "alltricks.fr" },
  "alarme-piscine": { nom: "Alarme-piscine.com", domaine: "alarme-piscine.com" },
  imou: { nom: "Imou", domaine: "store.imou.com" },
};

// Taille demandée à Google, pas la taille d'affichage (fixée à 14px dans
// LienMarchand.tsx) : à sz=16, le service renvoie parfois une icône générique grise
// (simple lettre) au lieu du vrai logo pour certains domaines (observé sur Amazon) ;
// à sz=64, il renvoie fiablement la vraie icône de marque, y compris pour tous les
// marchands ci-dessus (vérifié manuellement un par un). Le navigateur la redimensionne
// ensuite à l'affichage, avec un rendu plus net qu'une icône nativement petite.
export function faviconUrl(domaine: string, taille = 64): string {
  return `https://www.google.com/s2/favicons?domain=${domaine}&sz=${taille}`;
}

// Marchand(s) spécialisé(s) complémentaire(s) à Amazon selon la catégorie du
// projet — centralisé ici pour que la répartition catégorie → marchand reste à un seul
// endroit plutôt que dupliquée dans chaque composant qui affiche des liens marchands.
// Cdiscount sert de filet généraliste pour les catégories sans spécialiste identifié à
// ce jour.
// Imou n'a pas sa place ici (pas un marchand de toute la catégorie Domotique, seulement de
// quelques projets précis) : voir `marchandPrioritaire` ci-dessus, appelé séparément avec
// l'id du projet plutôt que sa catégorie.
// Piscine n'a pas de cas dédié ici : Piscine Center a été retiré (leur lien ne pointait
// que vers leur page d'accueil, faute de moteur de recherche exploitable, voir l'ancien
// commentaire dans l'historique git) au profit d'Alarme-piscine.com, plus pertinent mais
// affiché en marchand prioritaire sur des articles précis plutôt que sur toute la
// catégorie (voir marchandPrioritaire ci-dessus) — Piscine retombe donc sur Cdiscount
// comme les autres catégories sans spécialiste dédié à toute la catégorie.
// Ameublement n'a plus de cas dédié : Conforama n'a aucun programme d'affiliation actif
// sur Awin (vérifié août 2026, répertoire annonceurs — aucun résultat pertinent), donc
// cette catégorie retombe sur le filet généraliste Cdiscount comme les autres catégories
// sans spécialiste. `lienConforama` reste défini plus haut, prêt à être rebranché si un
// programme redevient disponible sur un réseau déjà en place.
// Électroménager et Domotique ont Electrodepot (Boulanger était introuvable sur
// Awin/Effiliation, Darty a refusé notre demande le 31/08/2026). Vélo a Alltricks
// (Decathlon est passé chez Rakuten Advertising sous le nom "Decathlon National", un
// réseau tiers non ouvert pour un seul marchand — `lienDecathlon` reste défini plus
// haut, prêt à être rebranché si ça change).
export function marchandsCategoriels(categorie: Categorie, recherche: string): { marchand: Marchand; href: string }[] {
  switch (categorie) {
    case "auto":
      return [{ marchand: "norauto", href: lienNorauto() }];
    case "electromenager":
    case "domotique":
      return [{ marchand: "electrodepot", href: lienElectrodepot(recherche) }];
    case "velo":
      return [{ marchand: "alltricks", href: lienAlltricks(recherche) }];
    default:
      return [{ marchand: "cdiscount", href: lienCdiscount(recherche) }];
  }
}
