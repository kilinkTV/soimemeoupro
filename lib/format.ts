export function formatEuros(valeur: number): string {
  return Math.round(valeur).toLocaleString("fr-FR") + "\u00a0€";
}

export function formatHeures(valeur: number): string {
  const totalMinutes = Math.round((valeur * 60) / 5) * 5;
  if (totalMinutes <= 0) return valeur > 0 ? "< 5 min" : "0 min";
  const heures = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (heures === 0) return `${minutes} min`;
  if (minutes === 0) return `${heures} h`;
  return `${heures} h ${minutes.toString().padStart(2, "0")}`;
}
