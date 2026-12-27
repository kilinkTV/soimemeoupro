"use client";

import { useEffect } from "react";
import { enregistrerVisiteProjet } from "@/lib/recents";

// Composant invisible : enregistre la visite d'une fiche projet en localStorage pour
// l'historique de la page « Mes projets » (voir components/HistoriqueProjets.tsx).
export default function EnregistrerVisite({ projetId }: { projetId: string }) {
  useEffect(() => {
    enregistrerVisiteProjet(projetId);
  }, [projetId]);

  return null;
}
