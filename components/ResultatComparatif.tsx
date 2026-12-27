"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CalculResultat, Fourchette, Projet } from "@/lib/types";
import { lienAmazon, marchandPrioritaire, marchandsCategoriels } from "@/lib/affiliation";
import { cleGroupementOutil, type UsageOutil } from "@/lib/outils";
import { formatEuros, formatHeures } from "@/lib/format";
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

function texteEconomie({ min, max }: Fourchette): { intro: string; montant: string; nuance: string } {
  const mid = (min + max) / 2;
  return {
    intro: mid >= 0 ? "Économie estimée en faisant vous-même\u00a0: environ" : "Le pro vous fait économiser environ",
    montant: formatEuros(Math.abs(mid)),
    // Les fourchettes DIY et pro se chevauchent : l'écart change de sens selon le devis.
    nuance: min < 0 && max > 0 ? "Selon le devis, l'écart peut s'inverser." : "",
  };
}

const VERDICT_LABELS: Record<CalculResultat["verdict"], string> = {
  "diy-recommande": "Faites-le vous-même",
  "pro-recommande": "Appelez un pro",
};

function classesMontant(gagnant: boolean): string {
  return `text-3xl font-extrabold leading-tight tracking-tight min-[360px]:text-4xl sm:text-5xl xl:text-6xl ${
    gagnant ? "text-brand-700 dark:text-brand-400" : "text-slate-950 dark:text-slate-100"
  }`;
}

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
  const dureeEnJours = formatDureeEnJours(resultat.tempsAmateurEstimeHeures);

  // Barre récap flottante : réapparaît une fois le bandeau de verdict scrollé au-dessus
  // de l'écran, pour garder le prix/verdict visible pendant la lecture du guide (long)
  // plus bas sur la page, sans avoir à remonter.
  const [verdictHorsEcran, setVerdictHorsEcran] = useState(false);
  const verdictRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = verdictRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entree]) => setVerdictHorsEcran(entree.intersectionRatio === 1),
      // Zone observée : tout ce qui est au-dessus de l'écran. Observer l'écran lui-même
      // raterait un défilement rapide qui saute par-dessus le bandeau sans l'afficher.
      { threshold: 1, rootMargin: "100000px 0px -100% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function remonterAuVerdict() {
    verdictRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="space-y-4">
      {/* Le résultat d'abord, le matériel à côté : la réponse est visible sans défiler, et
          elle se met à jour sous les yeux quand on décoche un outil. */}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-white p-5 lg:p-8 dark:bg-slate-900">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <p className="font-medium">Vous-même</p>
                <p className={classesMontant(diyGagnant)}>{formatEuros(milieu(resultat.coutTotalDIY))}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {/* Le coût DIY ne compte que le matériel à acheter (le temps n'est jamais
                      valorisé, voir lib/calcul.ts). */}
                  {toutDejaPossede ? "Tout le matériel est déjà possédé" : formatFourchette(resultat.coutTotalDIY)}
                </p>
              </div>
              <div>
                <p className="font-medium">Un pro</p>
                <p className={classesMontant(!diyGagnant)}>{formatEuros(milieu(resultat.coutTotalPro))}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {formatFourchette(resultat.coutTotalPro)} selon les devis
                </p>
              </div>
            </div>

            <div ref={verdictRef} className="mt-6 border-t-2 border-dashed border-slate-300 pt-5 dark:border-slate-700">
              <p className="text-2xl font-extrabold tracking-tight text-brand-700 dark:text-brand-400">{verdict}</p>
              <p className="mt-1">
                {economie.intro} <strong>{economie.montant}</strong>.{" "}
                <span className="text-slate-600 dark:text-slate-400">{economie.nuance}</span>
              </p>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex gap-2">
                <IconeHorloge className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Votre temps : {formatHeures(resultat.tempsAmateurEstimeHeures)}
                  {dureeEnJours && ` (${dureeEnJours})`}, contre {formatHeures(resultat.tempsProEstimeHeures)} pour un pro
                </span>
              </li>
              <li className="flex gap-2">
                <IconeAlerte className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Risque de devoir appeler un pro en rattrapage : {Math.round(resultat.probabiliteEchec * 100)} %</span>
              </li>
            </ul>

            <div className="no-print">
              <TrouverArtisan categorie={projet.categorie} sousCategorie={projet.sous_categorie} />
            </div>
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
        </div>

        {resultat.materielDetail.length > 0 && (
          <div className="rounded-2xl bg-white p-5 lg:p-8 dark:bg-slate-900">
            <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100">Matériel nécessaire</h2>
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
                        <span className="whitespace-nowrap rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-900/20 dark:text-brand-400">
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
                          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
                        />
                      )}
                      <LienMarchand
                        marchand="amazon"
                        href={lienAmazon(item.nom)}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
                      />
                      {specialises.map((specialise) => (
                        <LienMarchand
                          key={specialise.marchand}
                          marchand={specialise.marchand}
                          href={specialise.href}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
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
                  le coût DIY affiché.
                </>
              )}
            </p>
            <p className="no-print text-xs text-slate-500 mt-3 dark:text-slate-400">
              Liens affiliés (dont Amazon Partenaires) : ils peuvent nous rémunérer sans coût
              supplémentaire pour vous.
            </p>
          </div>
        )}
      </div>

      {/* Reprend le verdict pendant la lecture du guide (long) plus bas sur la page, une
          fois le bandeau d'origine sorti de l'écran — sans elle, il faut remonter pour
          se souvenir du prix. Repliée en pilule pour rester discrète, pas une vraie
          barre pleine largeur qui gênerait la lecture. */}
      {verdictHorsEcran && (
        <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={remonterAuVerdict}
            aria-label={`Revenir au résultat : ${verdict}, environ ${economie.montant}`}
            className="pointer-events-auto flex items-center gap-2.5 rounded-md bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-950"
          >
            <span className="font-semibold">{verdict}</span>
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
