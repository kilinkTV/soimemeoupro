import { formatEuros } from "@/lib/format";

// Les deux prix côte à côte sur une carte projet, le choix conseillé en orange (le
// moins cher, sauf quand la sécurité impose un pro).
export default function PrixCompares({ diy, pro, diyGagnant }: { diy: number; pro: number; diyGagnant: boolean }) {
  const gagnant = "text-xl font-extrabold text-brand-700 dark:text-brand-400";
  const perdant = "text-xl font-bold text-slate-950 dark:text-slate-100";
  return (
    <span className="flex flex-wrap items-baseline gap-x-6 gap-y-0.5">
      <span>
        Vous <span className={diyGagnant ? gagnant : perdant}>{formatEuros(diy)}</span>
      </span>
      <span>
        Pro <span className={diyGagnant ? perdant : gagnant}>{formatEuros(pro)}</span>
      </span>
    </span>
  );
}
