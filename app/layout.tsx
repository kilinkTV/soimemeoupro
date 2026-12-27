import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import AdsenseLoader from "@/components/AdsenseLoader";
import CookieConsent from "@/components/CookieConsent";
import GererCookiesLink from "@/components/GererCookiesLink";
import RechercheEntete from "@/components/RechercheEntete";
import LienMesProjets from "@/components/LienMesProjets";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSchema from "@/components/SiteSchema";
import { CATEGORIES } from "@/lib/categories";
import { getIndexRecherche } from "@/lib/projets";
import { SITE_URL } from "@/lib/site";

// Applique le thème sombre avant le premier rendu (avant hydratation React) pour
// éviter un flash de thème clair. Doit rester un script inline synchrone dans <head>.
const SCRIPT_THEME = `
(function () {
  try {
    var stocke = localStorage.getItem("smop:theme");
    var sombre = stocke ? stocke === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (sombre) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
`;

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });

const TITRE_SITE = "Soi-même ou Pro : comparez avant de vous lancer";
const DESCRIPTION_SITE =
  "Comparez le coût réel du DIY face à un pro : maison, auto & moto, jardin, électroménager, vélo, piscine, domotique, ameublement.";

const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITRE_SITE,
  description: DESCRIPTION_SITE,
  // Page d'accueil : app/page.tsx ne définit pas son propre `metadata`, donc ce
  // canonical s'applique bien à "/". Les autres pages définissent le leur.
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/rss.xml" },
  },
  // Aucune page ne redéfinit `robots`, donc ce réglage s'applique au site entier :
  // autorise les grandes vignettes d'image dans Google Discover / AI Overview.
  // Au niveau racine (pas dans googleBot) pour rester dans la balise <meta name="robots">
  // générique plutôt qu'une balise <meta name="googlebot"> séparée.
  robots: { index: true, follow: true, "max-image-preview": "large" },
  // Vérification de propriété Google Search Console : inactif tant que
  // NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION est vide (cf .env.local.example), pas de
  // balise <meta> générée dans ce cas.
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
  openGraph: {
    title: TITRE_SITE,
    description: DESCRIPTION_SITE,
    url: SITE_URL,
    siteName: "Soi-même ou Pro",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITRE_SITE,
    description: DESCRIPTION_SITE,
  },
};

// width/initialScale repris explicitement : un export `viewport` personnalisé
// remplace entièrement le viewport par défaut de Next.js (pas de fusion),
// donc on doit les redéclarer pour ne pas perdre le zoom/responsive.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efebe6" },
    { media: "(prefers-color-scheme: dark)", color: "#17120f" },
  ],
};

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const indexRecherche = getIndexRecherche();

  return (
    <html lang="fr" className={bricolage.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_THEME }} />
        <SiteSchema />
        {/* youtube-nocookie : connexion établie à l'avance pour les vidéos de guides
            (components/VideoYoutube.tsx). gstatic : favicons des liens marchands
            (lib/affiliation.ts::faviconUrl) — hint léger, pas de vraie connexion. */}
        <link rel="preconnect" href="https://www.youtube-nocookie.com" />
        <link rel="dns-prefetch" href="https://www.gstatic.com" />
        {/* Balise statique de vérification de propriété AdSense : contrairement au
            script adsbygoogle.js (chargé par AdsenseLoader uniquement après consentement
            publicitaire, conformément au RGPD), cette balise doit être présente dès le
            premier chargement pour que le robot de revue Google la détecte même quand
            personne n'a encore consenti aux cookies pub. */}
        {adsenseClientId && <meta name="google-adsense-account" content={adsenseClientId} />}
        {adsenseClientId && <AdsenseLoader clientId={adsenseClientId} />}
      </head>
      <body className="min-h-screen bg-slate-100 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <header className="no-print relative z-40 bg-white md:sticky md:top-0 dark:bg-slate-900">
          <div className="cadre flex flex-wrap items-center gap-x-6 gap-y-2 py-3 lg:gap-x-10">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl">
              <Image src="/logo-icon.png" alt="" width={323} height={280} priority className="h-8 w-auto sm:h-10" />
              <span>
                <span className="text-brand-600">soimemeoupro</span>.fr
              </span>
            </Link>
            <RechercheEntete index={indexRecherche} />
            <nav aria-label="Navigation principale" className="flex items-center gap-x-3.5 min-[360px]:gap-x-5 sm:gap-x-7 md:ml-auto">
              <Link href="/projets" className="py-2 font-semibold transition-colors hover:text-brand-700 dark:hover:text-brand-400">
                Projets
              </Link>
              <Link href="/comparateur" className="py-2 font-semibold transition-colors hover:text-brand-700 dark:hover:text-brand-400">
                Comparateur
              </Link>
              <Link href="/guides" className="py-2 font-semibold transition-colors hover:text-brand-700 dark:hover:text-brand-400">
                Guides
              </Link>
              <LienMesProjets />
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="no-print bg-slate-900 text-slate-200">
          <div className="cadre space-y-8 py-12 text-sm">
            <nav aria-label="Domaines">
              <p className="mb-3 text-base font-bold text-brand-400">Tous les domaines</p>
              <ul className="flex flex-wrap gap-x-8 gap-y-1 text-xl font-bold text-white lg:text-2xl">
                {CATEGORIES.map((categorie) => (
                  <li key={categorie.href}>
                    <Link href={categorie.href} className="inline-block py-1 transition-colors hover:text-brand-400">
                      {categorie.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="max-w-[75ch] border-t border-slate-700 pt-6">
              En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats
              remplissant les conditions requises. Certains liens vers d&apos;autres
              enseignes peuvent également nous rémunérer, sans coût supplémentaire pour
              vous.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/guides" className="underline hover:text-brand-400">
                Guides pratiques
              </Link>
              <Link href="/actualites" className="underline hover:text-brand-400">
                Actualités réglementaires
              </Link>
              <Link href="/glossaire" className="underline hover:text-brand-400">
                Glossaire
              </Link>
              <Link href="/faq" className="underline hover:text-brand-400">
                FAQ
              </Link>
              <Link href="/mes-projets" className="underline hover:text-brand-400">
                Mes projets
              </Link>
              <Link href="/methodologie" className="underline hover:text-brand-400">
                Méthodologie et sources
              </Link>
              <Link href="/a-propos" className="underline hover:text-brand-400">
                À propos
              </Link>
              <a href="mailto:benjmug@gmail.com" className="underline hover:text-brand-400">
                Contact
              </a>
              <Link href="/politique-de-confidentialite" className="underline hover:text-brand-400">
                Politique de confidentialité
              </Link>
              <GererCookiesLink />
              <Link href="/mentions-legales" className="underline hover:text-brand-400">
                Mentions légales &amp; CGU
              </Link>
              <Link href="/accessibilite" className="underline hover:text-brand-400">
                Accessibilité
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </footer>
        <CookieConsent />
      </body>
    </html>
  );
}
