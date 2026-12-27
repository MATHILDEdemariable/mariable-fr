import { Suspense, useEffect, useState } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { HelmetProvider } from "react-helmet-async";

import appCss from "../styles.css?url";
// ported from main.tsx
import "@/i18n";
import { startConsentedTracking } from "@/lib/consentedTracking";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { fetchSeoPage } from "@/lib/seo/seoPage.functions";
import type { SeoPage } from "@/lib/seo/pageHeads";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import CookieConsentBanner from "@/components/consent/CookieConsentBanner";
import AnalyticsProvider from "@/components/analytics/AnalyticsProvider";
import { ReaderModeProvider } from "@/contexts/ReaderModeContext";
import PaymentSuccessHandler from "@/components/premium/PaymentSuccessHandler";
import { CartProvider } from "@/components/cart/CartProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { WeddingProvider } from "@/contexts/WeddingContext";
// Import direct : barre affichée partout, un chunk obsolète ne doit jamais provoquer d'écran blanc
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import NotFound from "@/pages/NotFound";

const SITE_URL = "https://mariable.fr";
const DEFAULT_TITLE = "Mariable — L'application mariage pour planifier et coordonner le jour-J";
const DEFAULT_DESCRIPTION =
  "Mariable, l'application en ligne d'organisation mariage pour wedding planners & couples bien organisés.";
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap";

// Valeurs de consentement Google par défaut : doit s'exécuter avant tout tag (ex-index.html).
const CONSENT_DEFAULTS_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("consent", "default", {
  analytics_storage: "granted",
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
});
gtag("consent", "default", {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  wait_for_update: 500,
  region:
    "AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA-QC".split(
      ",",
    ),
});
(function () {
  var signals = {
    analytics: ["analytics_storage"],
    advertising: ["ad_storage", "ad_user_data", "ad_personalization"],
  };
  for (var purpose in signals) {
    var choice = null;
    try {
      var saved = JSON.parse(localStorage.getItem("cookie_consent_" + purpose) || "null");
      if (
        saved &&
        (saved.choice === "denied" || (saved.choice === "granted" && Date.now() - saved.at < 365 * 86400000))
      ) {
        choice = saved.choice;
      }
    } catch (e) {}
    if (navigator.globalPrivacyControl === true) choice = "denied";
    if (!choice) continue;
    var update = {};
    signals[purpose].forEach(function (signal) {
      update[signal] = choice;
    });
    gtag("consent", "update", update);
  }
})();
`;

// Calcul dynamique de la hauteur du header (ex-index.html).
const HEADER_HEIGHT_SCRIPT = `
(function () {
  var applyHeaderHeight = function () {
    var header = document.querySelector('header.site-header');
    if (header) {
      document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
    }
  };
  window.addEventListener('load', applyHeaderHeight);
  window.addEventListener('resize', applyHeaderHeight);
  if (typeof ResizeObserver !== 'undefined') {
    var observer = new ResizeObserver(applyHeaderHeight);
    var checkHeader = function () {
      var header = document.querySelector('header.site-header');
      if (header) {
        observer.observe(header);
      } else {
        setTimeout(checkHeader, 100);
      }
    };
    checkHeader();
  }
  applyHeaderHeight();
})();
`;

// Google Tag Manager + Google Analytics, chargés après la première interaction ou 3 s (ex-index.html).
// Meta Pixel et Hotjar : chargés par src/lib/consentedTracking.ts selon le choix cookies.
const LAZY_ANALYTICS_SCRIPT = `
(function () {
  var analyticsLoaded = false;
  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','GTM-WBJ2F95F');
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-2B5T8K9W7X';
    document.head.appendChild(ga);
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-2B5T8K9W7X');
  }
  window.addEventListener('scroll', loadAnalytics, { once: true });
  window.addEventListener('click', loadAnalytics, { once: true });
  window.addEventListener('touchstart', loadAnalytics, { once: true });
  setTimeout(loadAnalytics, 3000);
})();
`;

// Les balises SEO ne sont calculées que sur le serveur ; côté navigateur on garde celles reçues,
// puis react-helmet prend le relais page par page (elles portent data-rh comme avant).
let seoFromServer: SeoPage | null = null;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // L'application reste rendue dans le navigateur, comme avant la mise à niveau : seuls le <head>
  // et le texte de repli sont produits sur le serveur. Beaucoup de pages lisent localStorage au rendu.
  ssr: "data-only",
  staleTime: Infinity,
  loader: async ({ location }): Promise<SeoPage | null> => {
    if (typeof window !== "undefined") return seoFromServer;
    return fetchSeoPage({ data: { path: location.pathname } });
  },
  head: ({ loaderData }) => {
    const seo = loaderData ?? null;
    const title = seo?.title ?? DEFAULT_TITLE;
    const description = seo?.description ?? DEFAULT_DESCRIPTION;
    const ogImage = seo?.ogImage ?? `${SITE_URL}/og-image.jpg`;
    // data-rh : react-helmet remplace ces balises quand la page définit les siennes.
    const rh = { "data-rh": "true" };
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1.0" },
        { name: "theme-color", content: "#7F9474" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "light-content" },
        { name: "apple-mobile-web-app-title", content: "Mariable" },
        { title },
        { name: "description", content: description, ...rh },
        { property: "og:type", content: seo?.ogType ?? "website", ...rh },
        { property: "og:site_name", content: "Mariable", ...rh },
        { property: "og:locale", content: "fr_FR", ...rh },
        { property: "og:title", content: title, ...rh },
        { property: "og:description", content: description, ...rh },
        { property: "og:image", content: ogImage, ...rh },
        { property: "og:image:width", content: "1200", ...rh },
        { property: "og:image:height", content: "630", ...rh },
        ...(seo ? [{ property: "og:url", content: seo.url, ...rh }] : []),
        { name: "twitter:card", content: "summary_large_image", ...rh },
        { name: "twitter:image", content: ogImage, ...rh },
        { name: "twitter:title", content: title, ...rh },
        { name: "twitter:description", content: description, ...rh },
        { name: "twitter:site", content: "@mariable_fr", ...rh },
        { name: "google-site-verification", content: "phowAN_tytjuWJ6kTrzHJLTDW00RpLQbtu3QYdeyl-k" },
      ],
      links: [
        { rel: "icon", type: "image/png", href: "/logo-mariable-clean.png" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        { rel: "preload", as: "style", href: FONTS_URL },
        { rel: "stylesheet", href: FONTS_URL },
        { rel: "stylesheet", href: appCss },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/icons/apple-touch-icon-180.png" },
        { rel: "manifest", href: "/manifest.json" },
        ...(seo ? [{ rel: "canonical", href: seo.url, ...rh }] : []),
        ...(seo?.alternates ?? []).map((alternate) => ({ rel: "alternate", hrefLang: alternate.hreflang, href: alternate.href, ...rh })),
      ],
      scripts: [
        { children: CONSENT_DEFAULTS_SCRIPT },
        // Données structurées de la page (JSON-LD), lues par les moteurs de recherche et les IA.
        ...(seo?.jsonLd ?? []).map((json) => ({ type: "application/ld+json", children: json.replace(/</g, "\\u003c") })),
      ],
    };
  },
  scripts: () => [{ children: HEADER_HEIGHT_SCRIPT }, { children: LAZY_ANALYTICS_SCRIPT }],
  shellComponent: RootShell,
  component: RootComponent,
  pendingComponent: PageLoader,
  notFoundComponent: NotFound,
  errorComponent: RootErrorComponent,
});

// Loading component with accessibility improvements
function PageLoader() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-premium-warm"
      role="status"
      aria-label="Chargement du contenu"
    >
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-wedding-olive" aria-hidden="true" />
      <span className="sr-only">Chargement en cours...</span>
    </div>
  );
}

// Texte lisible sans JavaScript (robots IA, réseaux sociaux), retiré dès que l'application est montée.
function SeoFallbackContent({ html }: { html: string }) {
  const [isAppMounted, setIsAppMounted] = useState(false);
  useEffect(() => setIsAppMounted(true), []);
  if (isAppMounted) return null;
  return <div id="seo-fallback" dangerouslySetInnerHTML={{ __html: html }} />;
}

function RootShell({ children }: { children: React.ReactNode }) {
  const seo = useRouterState({ select: (state) => (state.matches[0]?.loaderData ?? null) as SeoPage | null });
  return (
    <html lang={seo?.lang ?? "fr"} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WBJ2F95F"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {seo?.bodyHtml ? <SeoFallbackContent html={seo.bodyHtml} /> : null}
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Reload once when a dynamic import fails (stale chunk after new deploy) — ported from main.tsx
const handleChunkError = (message: string) => {
  if (!/Failed to fetch dynamically imported module|Importing a module script failed/i.test(message)) return;
  const key = "chunk-reload-attempt";
  const lastReloadAt = Number(sessionStorage.getItem(key)) || 0;
  if (Date.now() - lastReloadAt < 10000) return;
  sessionStorage.setItem(key, String(Date.now()));
  window.location.reload();
};

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const loaderData = Route.useLoaderData();
  if (typeof window !== "undefined" && loaderData && !seoFromServer) seoFromServer = loaderData;

  // ported from main.tsx
  useEffect(() => {
    const onError = (event: ErrorEvent) => handleChunkError(event.message || "");
    const onRejection = (event: PromiseRejectionEvent) => {
      const message = (event.reason as { message?: string } | null)?.message || String(event.reason || "");
      handleChunkError(message);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    startConsentedTracking();
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <AuthProvider>
          <WeddingProvider>
            <ReaderModeProvider>
              <CartProvider>
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <AnalyticsProvider>
                    <PaymentSuccessHandler />
                    <CookieConsentBanner />
                    {/* Copilot hidden; its component and server function are retained for later reactivation. */}
                    <Suspense fallback={<PageLoader />}>
                      <Outlet />
                      <MobileBottomNav />
                      <div className="md:hidden h-16" aria-hidden="true" />
                    </Suspense>
                  </AnalyticsProvider>
                </TooltipProvider>
              </CartProvider>
            </ReaderModeProvider>
          </WeddingProvider>
        </AuthProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
}

function RootErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Une erreur est survenue. Vous pouvez réessayer ou revenir à l'accueil.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Try again
          </button>
          <a href="/" className="border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
