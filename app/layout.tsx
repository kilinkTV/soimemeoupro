import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import AdsenseLoader from "@/components/AdsenseLoader";
import CookieConsent from "@/components/CookieConsent";
import GererCookiesLink from "@/components/GererCookiesLink";
import BarreRecherche from "@/components/BarreRecherche";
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

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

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
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const indexRecherche = getIndexRecherche();

  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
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
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:border-slate-800/70 dark:bg-slate-950/80">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-3 sm:gap-x-4">
            {/* Sur mobile, logo+nom tiennent sur une seule ligne (pas de tagline, cachée
                ci-dessous) pour garder ce bloc compact : empilés verticalement avec la
                tagline sur deux lignes, il occupait à lui seul près d'un écran entier —
                gênant d'autant plus que le header est sticky (toujours affiché au scroll). */}
            <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:flex-col sm:gap-2">
              <Image
                src="/logo-icon.png"
                alt=""
                width={323}
                height={280}
                priority
                className="h-7 w-auto sm:h-10 md:h-12"
              />
              <span className="flex flex-col sm:items-center">
                <span className="text-sm font-extrabold tracking-tight sm:mt-0.5 sm:text-lg md:text-xl">
                  <span className="text-brand-600">soimemeoupro</span>
                  <span className="text-slate-900 dark:text-slate-100">.fr</span>
                </span>
                <span className="hidden text-center text-[11px] font-bold tracking-wide sm:block">
                  <span className="text-slate-900 dark:text-slate-100">FAITES-LE </span>
                  <span className="text-brand-700 dark:text-brand-600">VOUS-MÊME</span>
                  <span className="text-slate-900 dark:text-slate-100"> OU FAITES APPEL À UN </span>
                  <span className="text-brand-700 dark:text-brand-600">PRO</span>
                </span>
              </span>
            </Link>

            {/* order-2 + ml-auto : sur mobile, ces boutons rejoignent le logo sur la
                première ligne (la recherche, forcée en ligne 2 juste après par
                basis-full ci-dessous, ne les repousse pas). Boutons resserrés (gap,
                padding, taille du texte) pour que le bloc logo + ce bloc tienne sur une
                seule ligne à 375px de large plutôt que de basculer entièrement à la
                ligne suivante faute de place. À partir de sm, l'ordre DOM normal reprend
                (recherche entre logo et boutons) avec un espacement plus confortable. */}
            <div className="order-2 ml-auto flex items-center gap-x-1.5 text-sm text-slate-600 sm:order-none sm:gap-x-3 dark:text-slate-400">
              <LienMesProjets />
              <ThemeToggle />
              <Link
                href="/comparateur"
                className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-brand-600/20 transition-colors hover:bg-brand-700 sm:px-4 sm:text-sm"
              >
                Comparateur
              </Link>
            </div>

            {/* basis-full force cette recherche sur sa propre ligne en dessous du logo
                sur mobile (order-3 la place après le bloc logo+boutons) ; sm:contents
                efface ce wrapper pour laisser BarreRecherche reprendre sa place normale
                entre logo et boutons à partir de sm. */}
            <div className="order-3 basis-full sm:order-none sm:contents">
              <BarreRecherche index={indexRecherche} />
            </div>
          </div>
          <nav
            aria-label="Catégories"
            className="relative border-t border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40"
          >
            <div className="mx-auto flex max-w-5xl gap-x-5 gap-y-1 overflow-x-auto px-4 text-sm text-slate-600 [scrollbar-width:thin] dark:text-slate-400">
              <Link href="/projets" className="shrink-0 whitespace-nowrap py-2.5 font-semibold text-slate-900 transition-colors hover:text-brand-700 dark:text-slate-100 dark:hover:text-brand-400">
                Tous les projets
              </Link>
              {CATEGORIES.map((categorie) => (
                <Link
                  key={categorie.href}
                  href={categorie.href}
                  className="shrink-0 whitespace-nowrap py-2.5 transition-colors hover:text-brand-700 dark:hover:text-brand-400"
                >
                  {categorie.label}
                </Link>
              ))}
            </div>
            {/* Indice visuel qu'il y a d'autres catégories à faire défiler horizontalement
                (pas d'affordance native sur mobile, contrairement au scroll vertical). */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 h-full w-8 bg-gradient-to-l from-slate-50 to-transparent dark:from-slate-900"
            />
          </nav>
        </header>
        {/* Conteneur élargi (jusqu'à 1440px) : la colonne de contenu garde sa largeur
            de lecture habituelle (max-w-5xl), mais deux rails de 160px (format IAB
            "wide skyscraper") s'ouvrent de chaque côté sur grand écran, prêts à
            accueillir de futures publicités sans jamais toucher au texte. */}
        <div className="mx-auto flex max-w-[1440px] justify-center gap-6 px-4">
          <aside aria-hidden="true" className="hidden w-[160px] shrink-0 min-[1440px]:block" />
          <main className="w-full max-w-5xl py-8">{children}</main>
          <aside aria-hidden="true" className="hidden w-[160px] shrink-0 min-[1440px]:block" />
        </div>
        <footer className="no-print border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
          <div className="mx-auto max-w-5xl px-4 py-6 text-xs text-slate-500 space-y-3 dark:text-slate-400">
            <p>
              En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats
              remplissant les conditions requises. Certains liens vers d&apos;autres
              enseignes (ManoMano notamment) peuvent également nous rémunérer, sans coût
              supplémentaire pour vous.
            </p>
            <Link
              href="/"
              className="inline-block rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white no-underline shadow-sm shadow-brand-600/20 transition-colors hover:bg-brand-700"
            >
              Retour à l&apos;accueil
            </Link>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <Link href="/guides" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Guides pratiques
              </Link>
              <Link href="/actualites" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Actualités réglementaires
              </Link>
              <Link href="/glossaire" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Glossaire
              </Link>
              <Link href="/faq" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                FAQ
              </Link>
              <Link href="/mes-projets" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Mes projets
              </Link>
              <Link href="/methodologie" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Méthodologie et sources
              </Link>
              <Link href="/a-propos" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                À propos
              </Link>
              <a href="mailto:benjmug@gmail.com" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Contact
              </a>
              <Link href="/politique-de-confidentialite" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Politique de confidentialité
              </Link>
              <GererCookiesLink />
              <Link href="/mentions-legales" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Mentions légales &amp; CGU
              </Link>
              <Link href="/accessibilite" className="underline hover:text-brand-600 dark:hover:text-brand-400">
                Accessibilité
              </Link>
            </div>
          </div>
        </footer>
        <CookieConsent />
      </body>
    </html>
  );
}
