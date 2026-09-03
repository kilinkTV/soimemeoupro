"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CalculResultat, Fourchette, Projet } from "@/lib/types";
import { lienAmazon, lienManoMano, marchandPrioritaire, marchandsCategoriels } from "@/lib/affiliation";
import { cleGroupementOutil, type UsageOutil } from "@/lib/outils";
import { formatEuros } from "@/lib/format";
import LienMarchand from "@/components/LienMarchand";
import TrouverArtisan from "@/components/TrouverArtisan";

// Icônes de repère visuel devant les lignes temps/risque (même convention que
// components/icones/IconesCategories.tsx : trait 24x24, currentColor) — permettent de
// scanner la carte au coup d'œil sans avoir à relire chaque libellé.
function IconeHorloge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </svg>
  );
}

function IconeAlerte({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 4.5 21 19.5H3z" strokeLinejoin="round" />
      <path d="M12 10v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function formatFourchette(f: { min: number; max: number }): string {
  if (Math.round(f.min) === Math.round(f.max)) return formatEuros(f.min);
  return `${formatEuros(f.min)} – ${formatEuros(f.max)}`;
}

function milieu(f: { min: number; max: number }): number {
  return (f.min + f.max) / 2;
}

function formatHeures(valeur: number): string {
  const totalMinutes = Math.round((valeur * 60) / 5) * 5;
  if (totalMinutes <= 0) return valeur > 0 ? "< 5 min" : "0 min";
  const heures = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (heures === 0) return `${minutes} min`;
  if (minutes === 0) return `${heures} h`;
  return `${heures} h ${minutes.toString().padStart(2, "0")}`;
}

// Durée réaliste d'une session de bricolage amateur, pauses comprises (pas 8 h à la
// chaîne) : sert uniquement à donner un repère "combien de journées/week-ends" pour les
// gros projets, en plus du décompte précis en heures ci-dessus.
const HEURES_PAR_JOUR_BRICOLAGE = 6;
const SEUIL_AFFICHAGE_JOURS = 6;

function formatDureeEnJours(heuresTotal: number): string | null {
  if (heuresTotal < SEUIL_AFFICHAGE_JOURS) return null;
  const jours = Math.round((heuresTotal / HEURES_PAR_JOUR_BRICOLAGE) * 2) / 2;
  const texteJours = jours === 1 ? "1 jour" : `${jours} jours`;
  if (jours <= 2) return `≈ ${texteJours} de bricolage`;
  const weekEnds = Math.ceil(jours / 2);
  return `≈ ${texteJours} de bricolage, à étaler sur ${weekEnds} week-ends par exemple`;
}

function texteEconomie(economie: Fourchette): { intro: string; montant: string; fourchette: string } {
  const mid = milieu(economie);
  const bornesAbs = [Math.abs(economie.min), Math.abs(economie.max)].sort((a, b) => a - b);
  const fourchetteAbs = formatFourchette({ min: bornesAbs[0], max: bornesAbs[1] });
  if (mid >= 0) {
    return {
      intro: "Économie estimée en faisant vous-même :",
      montant: formatEuros(mid),
      fourchette: fourchetteAbs,
    };
  }
  return {
    intro: "Le pro vous ferait économiser environ :",
    montant: formatEuros(Math.abs(mid)),
    fourchette: fourchetteAbs,
  };
}

const VERDICT_LABELS: Record<CalculResultat["verdict"], { titre: string; classe: string }> = {
  "diy-recommande": {
    titre: "DIY recommandé",
    classe: "bg-green-50 border-green-300 text-green-900 dark:bg-green-950/50 dark:border-green-800 dark:text-green-100",
  },
  "pro-recommande": {
    titre: "Le pro est probablement plus rentable",
    classe: "bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-100",
  },
};

export default function ResultatComparatif({
  resultat,
  projet,
  materielDejaPossede,
  onToggleMaterielPossede,
  usageOutils,
}: {
  resultat: CalculResultat;
  projet: Projet;
  materielDejaPossede: Set<string>;
  onToggleMaterielPossede: (nom: string) => void;
  usageOutils: Map<string, UsageOutil>;
}) {
  const verdict = VERDICT_LABELS[resultat.verdict];
  const economie = texteEconomie(resultat.economie);
  const toutDejaPossede = milieu(resultat.coutMaterielAAcheter) === 0;
  const diyGagnant = resultat.verdict === "diy-recommande";
  // Reprend la couleur du bandeau de verdict (vert DIY / ambre pro) sur la carte
  // gagnante : sans ça, il faut relire le texte du bandeau pour savoir laquelle des
  // deux cartes (identiques sinon) est la recommandation, alors qu'un simple repère
  // visuel suffit à l'œil.
  const CARTE_GAGNANTE: Record<CalculResultat["verdict"], { carte: string; badge: string }> = {
    "diy-recommande": {
      carte: "border-green-300 ring-1 ring-green-100 dark:border-green-800 dark:ring-green-950/50",
      badge: "border-green-300 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950/50 dark:text-green-400",
    },
    "pro-recommande": {
      carte: "border-amber-300 ring-1 ring-amber-100 dark:border-amber-800 dark:ring-amber-950/50",
      badge: "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-400",
    },
  };
  const classesCarteNeutre = "border-slate-200 dark:border-slate-800";

  // Barre récap flottante : réapparaît une fois le bandeau de verdict scrollé au-dessus
  // de l'écran, pour garder le prix/verdict visible pendant la lecture du guide (long)
  // plus bas sur la page, sans avoir à remonter. `boundingClientRect.top < 0` exclut le
  // cas où le bandeau n'a pas encore été atteint (au-dessous de l'écran, avant lecture).
  const [verdictHorsEcran, setVerdictHorsEcran] = useState(false);
  const verdictRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = verdictRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entree]) => setVerdictHorsEcran(!entree.isIntersecting && entree.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function remonterAuVerdict() {
    verdictRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="space-y-4">
      {/* Ordre volontaire : matériel (ce qu'on a déjà) → comparaison chiffrée → verdict,
          plutôt que le verdict en premier — on part de ce que l'utilisateur possède,
          puis on construit le raisonnement, et le verdict arrive en conclusion plutôt
          qu'en affirmation à prendre pour argent comptant avant d'avoir vu le détail. */}
      {resultat.materielDetail.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-700 mb-2 dark:text-slate-300">Matériel nécessaire</p>
          <p className="text-xs text-slate-500 mb-3 dark:text-slate-400">
            Décochez ce que vous possédez déjà (outils réutilisables ou matériaux en stock) : le
            coût DIY se met à jour en conséquence, et peut descendre à 0 € si vous avez déjà tout.
          </p>
          <ul className="text-sm text-slate-600 space-y-2 dark:text-slate-400">
            {resultat.materielDetail.map((item) => {
              const dejaPossede = materielDejaPossede.has(item.nom);
              // Un outil réutilisé ailleurs sur le site amortit mieux son achat qu'un
              // outil à usage unique : on ne l'affiche que pour les vrais outils
              // réutilisables (pas les matériaux/consommables), et seulement s'il sert
              // à au moins un autre projet que celui-ci.
              const nombreAutresProjets =
                item.type === "outil" ? (usageOutils.get(cleGroupementOutil(item.nom))?.occurrences ?? 1) - 1 : 0;
              const specialises = marchandsCategoriels(projet.categorie, item.nom);
              const prioritaire = marchandPrioritaire(projet.id, item.nom);
              return (
                <li
                  key={item.nom}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-100 pb-2 last:border-0 last:pb-0 dark:border-slate-800"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    {/* Toute la ligne (pas juste la case de 16px) est cliquable via ce
                        <label> : zone de contact bien plus confortable au tactile. */}
                    <label className="flex cursor-pointer items-center gap-2 py-1">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 accent-brand-600 dark:border-slate-600"
                        checked={!dejaPossede}
                        onChange={() => onToggleMaterielPossede(item.nom)}
                      />
                      <span className={dejaPossede ? "line-through text-slate-500 dark:text-slate-400" : ""}>
                        {item.nom}
                        <span className="text-slate-500 dark:text-slate-400"> — env. {formatFourchette({ min: item.coutMin, max: item.coutMax })}</span>
                      </span>
                    </label>
                    {nombreAutresProjets > 0 && (
                      <span className="whitespace-nowrap rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-900/20 dark:text-brand-400">
                        Sert aussi pour {nombreAutresProjets} autre{nombreAutresProjets > 1 ? "s" : ""} projet
                        {nombreAutresProjets > 1 ? "s" : ""}
                      </span>
                    )}
                  </span>
                  <span className="no-print flex flex-wrap gap-2">
                    {prioritaire && (
                      <LienMarchand
                        marchand={prioritaire.marchand}
                        href={prioritaire.href}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
                      />
                    )}
                    <LienMarchand
                      marchand="amazon"
                      href={lienAmazon(item.nom)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
                    />
                    <LienMarchand
                      marchand="manomano"
                      href={lienManoMano(item.nom)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
                    />
                    {specialises.map((specialise) => (
                      <LienMarchand
                        key={specialise.marchand}
                        marchand={specialise.marchand}
                        href={specialise.href}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
                      />
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-sm font-medium text-slate-700 mt-3 pt-3 border-t border-slate-200 dark:text-slate-300 dark:border-slate-800">
            {toutDejaPossede ? (
              "Tout est déjà coché comme possédé : 0 € à acheter."
            ) : (
              <>
                Total à acheter (décochez ce que vous possédez déjà) :{" "}
                <strong>{formatFourchette(resultat.coutMaterielAAcheter)}</strong>, déjà inclus dans
                le coût DIY ci-dessous.
              </>
            )}
          </p>
          <p className="no-print text-xs text-slate-500 mt-3 dark:text-slate-400">
            Liens affiliés (dont Amazon Partenaires) : ils peuvent nous rémunérer sans coût
            supplémentaire pour vous.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className={`rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${diyGagnant ? CARTE_GAGNANTE["diy-recommande"].carte : classesCarteNeutre}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">Faire soi-même (DIY)</p>
            {diyGagnant && (
              <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${CARTE_GAGNANTE["diy-recommande"].badge}`}>
                Recommandé
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">≈ {formatEuros(milieu(resultat.coutTotalDIY))}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {/* Le coût DIY total ne compte plus que le matériel à acheter (le temps
                n'est jamais valorisé, voir lib/calcul.ts) : ré-afficher le détail
                matériel ici serait un doublon exact du chiffre juste au-dessus. On ne
                garde qu'une précision quand elle apporte une info que le chiffre seul
                ne dit pas — pourquoi le total tombe à 0 €. */}
            {toutDejaPossede ? "Tout le matériel est déjà possédé" : `${formatFourchette(resultat.coutTotalDIY)} selon les devis`}
          </p>

          <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <IconeHorloge className="h-4 w-4 shrink-0" />
            Temps estimé : {formatHeures(resultat.tempsAmateurEstimeHeures)}
          </p>
          {formatDureeEnJours(resultat.tempsAmateurEstimeHeures) && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatDureeEnJours(resultat.tempsAmateurEstimeHeures)}
            </p>
          )}
          <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <IconeAlerte className="h-4 w-4 shrink-0" />
            Risque d&apos;échec nécessitant un pro en rattrapage : {Math.round(resultat.probabiliteEchec * 100)} %
          </p>
        </div>

        <div className={`rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${!diyGagnant ? CARTE_GAGNANTE["pro-recommande"].carte : classesCarteNeutre}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">Faire appel à un artisan</p>
            {!diyGagnant && (
              <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${CARTE_GAGNANTE["pro-recommande"].badge}`}>
                Recommandé
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">≈ {formatEuros(milieu(resultat.coutTotalPro))}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{formatFourchette(resultat.coutTotalPro)} selon les devis</p>

          <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <IconeHorloge className="h-4 w-4 shrink-0" />
            Temps estimé : {formatHeures(resultat.tempsProEstimeHeures)}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Temps supplémentaire si DIY : {formatHeures(resultat.tempsPerduSupplementaireHeures)}
          </p>

          <div className="no-print">
            <TrouverArtisan categorie={projet.categorie} sousCategorie={projet.sous_categorie} />
          </div>
        </div>
      </div>

      <div ref={verdictRef} className={`rounded-2xl border p-4 shadow-sm ${verdict.classe}`}>
        <p className="font-semibold text-lg">{verdict.titre}</p>
        <p className="text-sm mt-1">
          {economie.intro} <strong>≈ {economie.montant}</strong>{" "}
          {/* Pas d'opacité ici : sur les fonds teintés (vert/ambre) de cette carte, une
              opacité réduite peut faire passer le texte sous le seuil de contraste WCAG
              (vérifié : ratio 4.08 avec opacity-70 sur fond ambré clair, sous les 4.5
              requis) — la couleur héritée à pleine opacité reste toujours conforme. */}
          <span>({economie.fourchette} selon les devis)</span>
        </p>
      </div>

      <Link
        href="/methodologie"
        className="no-print inline-block text-xs text-slate-500 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-700 hover:decoration-brand-400 dark:text-slate-400 dark:decoration-slate-600 dark:hover:text-brand-400"
      >
        D&apos;où viennent ces chiffres ?
      </Link>

      {resultat.avertissementSecurite && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-900 text-sm dark:border-red-800 dark:bg-red-950/50 dark:text-red-100">
          <p className="font-semibold mb-1">Point de vigilance réglementaire</p>
          <p>{resultat.avertissementSecurite}</p>
        </div>
      )}

      {/* Reprend le verdict pendant la lecture du guide (long) plus bas sur la page, une
          fois le bandeau d'origine sorti de l'écran — sans elle, il faut remonter pour
          se souvenir du prix. Repliée en pilule pour rester discrète, pas une vraie
          barre pleine largeur qui gênerait la lecture. */}
      {verdictHorsEcran && (
        <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={remonterAuVerdict}
            aria-label={`Revenir au résultat : ${verdict.titre}, environ ${economie.montant}`}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium shadow-lg backdrop-blur transition-transform hover:-translate-y-0.5 ${verdict.classe}`}
          >
            <span className="font-semibold">{verdict.titre}</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span>≈ {economie.montant}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
