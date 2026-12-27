import type { NiveauRisque } from "./types";

export const RISQUE_LABELS: Record<NiveauRisque, { label: string }> = {
  faible: { label: "Risque faible" },
  moyen: { label: "Risque moyen" },
  eleve: { label: "Risque élevé" },
};
