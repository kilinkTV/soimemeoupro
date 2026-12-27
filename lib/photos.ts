import type { Categorie } from "./types";

export interface Photo {
  chemin: string;
  // Largeur du JPEG source, nécessaire pour construire le srcset (lib/images.ts).
  largeur: number;
}

const DOSSIER = "/images/categories";

// Photos libres de droits (Pexels, licence gratuite, aucune attribution requise).
// L'électroménager n'en a pas : celle du dossier montre la réparation d'un disque dur.
export const PHOTO_PAR_CATEGORIE: Partial<Record<Categorie, Photo>> = {
  auto: { chemin: `${DOSSIER}/auto.jpg`, largeur: 1600 },
  maison: { chemin: `${DOSSIER}/maison.jpg`, largeur: 1600 },
  jardin: { chemin: `${DOSSIER}/jardin.jpg`, largeur: 1600 },
  velo: { chemin: `${DOSSIER}/velo.jpg`, largeur: 1600 },
  piscine: { chemin: `${DOSSIER}/piscine.jpg`, largeur: 1600 },
  domotique: { chemin: `${DOSSIER}/domotique.jpg`, largeur: 1600 },
  ameublement: { chemin: `${DOSSIER}/ameublement.jpg`, largeur: 1600 },
  electricite: { chemin: `${DOSSIER}/electricite.jpg`, largeur: 1600 },
  plomberie: { chemin: `${DOSSIER}/plomberie.jpg`, largeur: 1600 },
  energie: { chemin: `${DOSSIER}/energie.jpg`, largeur: 1600 },
};

// Une fiche projet n'a une photo que si l'image montre vraiment ce projet. En ajouter une
// ici suffit pour qu'elle apparaisse sur la fiche ; dans le doute, mieux vaut aucune photo.
export const PHOTO_PAR_PROJET: Record<string, Photo> = {
  "plaquettes-de-frein": { chemin: "/images/carrousel/plaquettes-de-frein.jpg", largeur: 1125 },
  "changement-disques-frein": { chemin: "/images/carrousel/plaquettes-de-frein.jpg", largeur: 1125 },
  "changement-filtre-air-moteur": { chemin: "/images/carrousel/filtre-air-habitacle.jpg", largeur: 1125 },
  "vidange-huile-moteur": { chemin: `${DOSSIER}/auto.jpg`, largeur: 1600 },
  "changement-batterie-velo-electrique": { chemin: "/images/carrousel/batterie-velo-electrique.jpg", largeur: 1127 },
  "terrasse-deck": { chemin: "/images/carrousel/terrasse-deck.jpg", largeur: 1124 },
  "gazon-synthetique": { chemin: "/images/carrousel/gazon-synthetique.jpg", largeur: 1280 },
  "taille-haie": { chemin: `${DOSSIER}/jardin.jpg`, largeur: 1600 },
  "peinture-interieure": { chemin: `${DOSSIER}/maison.jpg`, largeur: 1600 },
  "montage-meubles-kit": { chemin: `${DOSSIER}/ameublement.jpg`, largeur: 1600 },
  "installation-thermostat-connecte": { chemin: `${DOSSIER}/domotique.jpg`, largeur: 1600 },
  "changement-prise-electrique": { chemin: `${DOSSIER}/electricite.jpg`, largeur: 1600 },
  "reparation-fuite-plomberie": { chemin: `${DOSSIER}/plomberie.jpg`, largeur: 1600 },
  "installation-panneaux-solaires-plug-and-play": { chemin: `${DOSSIER}/energie.jpg`, largeur: 1600 },
};
