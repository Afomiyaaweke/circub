import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";
import { PwaRegister } from "@/components/pwa-register";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// v114 SEO: every absolute URL (OG, twitter, canonical, JSON-LD) must resolve
// against the PRODUCTION origin - without metadataBase Next.js falls back to
// localhost and social cards / search results break silently.
// v238: origin fixed to the then-canonical circubawd.vercel.app host (the old
// circub.vercel.app hostname 301-redirects to it - canonicals, OG URLs and
// JSON-LD @ids must never point at a redirecting domain), and the title /
// v281: metadataBase + every JSON-LD @id/url/logo moved to
// https://mudayi.vercel.app - the Vercel project was renamed circubAwd
// -> mudayi, so the canonical host changed (circubawd.vercel.app only
// 307-redirects to it). Sitemap/robots/llms moved in the same release.
// description / keywords / structured data now carry the market research
// positioning so Google ranks Mudayi for what it is: the fastest way to
// research real prices and real answers in any city.
export const metadata: Metadata = {
  metadataBase: new URL("https://mudayi.vercel.app"),
  // v269 GLOBAL SEO: the title / description / keywords now say the coverage
  // out loud - any city, any country, any currency - so Google and the AI
  // answer engines rank Mudayi for worldwide price research, not one
  // market. (The community itself is worldwide: prices post wherever locals
  // post, the composer resolves every UN member state, and the app UI ships
  // in six languages.)
  // v280: the tab title is exactly "Mudayi Market Research" on EVERY page
  // (user request) - the v269 coverage copy lives on in description/keywords.
  title: "Mudayi Market Research",
  description: "American business solution for market research: real local prices in any city and any country, cash-bounty questions answered by locals in minutes, an AI price scanner, itemized proforma estimates and registered sellers - free on Mudayi.",
  keywords: ["market research", "market research tool", "best market research tool", "price intelligence", "consumer insights", "field research", "real local prices", "prices worldwide", "global price comparison", "cost of living comparison", "travel prices", "travel budget planner", "what things cost", "what things cost around the world", "verified locals", "community prices", "local prices any country", "find local businesses", "proforma", "registered sales", "american business solution",
   "american business solution for market research", "Mudayi"],
  authors: [{ name: "Mudayi Team" }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Mudayi",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  // v115: Google Search Console ownership verification (HTML tag method).
  // Renders <meta name="google-site-verification" content="..."/> in the head
  // of every server-rendered page - Search Console only needs it on the
  // homepage of the property, the field scopes it sitewide for free.
  verification: {
    google: "k4y2XXT7oVqj2RFHW2DErwumylcLCunw9gsFo9ld3ts",
  },
  // v269: hreflang makes the region coverage explicit - one canonical page,
  // the default for every locale (x-default) plus English, so search engines
  // never scope the site to one country by accident.
  alternates: {
    canonical: "/",
    languages: {
      "x-default": "/",
      "en": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-64.png", type: "image/png", sizes: "64x64" },
      { url: "/favicon-256.png", type: "image/png", sizes: "256x256" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Mudayi Market Research",
    description: "American business solution for market research: real local prices in any city and any country, cash-bounty questions answered by locals in minutes, an AI price scanner, itemized proforma estimates and registered sellers - free on Mudayi.",
    url: "/",
    siteName: "Mudayi",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mudayi - know what things actually cost anywhere in the world, from the locals",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mudayi Market Research",
    description: "American business solution for market research: real local prices in any city and any country, cash-bounty questions answered by locals in minutes, an AI price scanner, itemized proforma estimates and registered sellers - free on Mudayi.",
    images: ["/og-image.png"],
  },
};

// v114 AI/SEO: sitewide structured data. Three schema.org entities so both
// classic search engines and AI answer engines (ChatGPT search, Perplexity,
// Google AI Overviews, Copilot) can quote Mudayi accurately: the site
// itself, the installable application, and the organization behind it.
// Facts only - no invented ratings, no invented numbers.
const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://mudayi.vercel.app/#website",
      "name": "Mudayi",
      "url": "https://mudayi.vercel.app/",
      "inLanguage": "en",
      "description":
        "The American business solution for market research, worldwide: locals in any city and any country post real prices for products, services, restaurants and transport, answer cash-bounty questions, and the community votes so accurate data rises to the top.",
    },
    {
      "@type": "WebApplication",
      "@id": "https://mudayi.vercel.app/#app",
      "name": "Mudayi",
      "url": "https://mudayi.vercel.app/",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Any (installable web app - Android, iOS, desktop)",
      "browserRequirements": "Requires JavaScript",
      "description":
        "The American business solution for market research for any city and any country: real local prices, cash-bounty questions answered by locals in minutes, an AI price scanner, an itemized proforma cost estimator, on-demand research talent, and registered sellers. Free, no app store needed.",
      // v269 GLOBAL: tell the machines the coverage explicitly - worldwide
      // service area, prices in any currency, and the six UI languages the
      // app actually ships in (i18n.tsx LANGUAGES).
      "areaServed": "Worldwide",
      "availableLanguage": [
        "English", "Amharic", "Swahili", "Arabic", "French", "Chinese"
      ],
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "featureList": [
        "Price intelligence - real local prices posted by locals",
        "Prices in any currency - any city, any country",
        "Cash-bounty questions answered by locals in minutes",
        "AI price scanner (PriceLens)",
        "Itemized proforma cost estimator",
        "On-demand research panel - verified local talents",
        "Community votes and ratings to surface accurate data",
        "Registered sellers with name and ratings behind every post",
      ],
      "publisher": {
        "@type": "Organization",
        "@id": "https://mudayi.vercel.app/#org",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://mudayi.vercel.app/#org",
      "name": "Mudayi",
      "url": "https://mudayi.vercel.app/",
      "logo": "https://mudayi.vercel.app/logo.png",
      "email": "support@tenetbid.com",
      "areaServed": "Worldwide",
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#059669",
};

// ============================================================================
// v260 BOOT SPLASH - the "it's like this on mobile" screenshot fix.
//
// The compiled stylesheet is ~240 KB; on a 3G phone the HTML (and its raw
// text) paints SECONDS before the CSS arrives, and because the stylesheet
// carries every `hidden` rule even desktop-only widgets (the right sidebar)
// flash on phones. Parser-order facts this relies on:
//  - <html class="circub-booting"> below is SSR STATIC - the gate is active
//    from the first painted byte, before ANY script gets to run;
//  - the body-first inline <style> is parsed before the rest of the body, so
//    the gate + splash styles apply without waiting for the stylesheet;
//  - the reveal script sits AFTER the stylesheet links, and parser-inserted
//    scripts wait for pending stylesheets - so it runs exactly when the CSS
//    finished (or failed), never earlier. The 4 s cap covers the FAILED
//    stylesheet case (listeners attach after the error already fired);
//  - <noscript> unhides everything for no-JS visitors and crawlers.
// The splash node stays in the DOM (display:none once ready) so React
// hydration always finds the exact markup it rendered.
// ============================================================================
const BOOT_STYLE = `html.circub-booting body>*:not(#circub-boot){display:none!important}
#circub-boot{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#02140c;color:#eaf2ee;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}
html.circub-ready #circub-boot{display:none}
#circub-boot .circub-mark{width:58px;height:58px}
#circub-boot b{font-size:20px;letter-spacing:.2px}
#circub-boot small{font-size:13px;opacity:.72}
@keyframes circub-boot-spin{to{transform:rotate(360deg)}}
#circub-boot .circub-ring{width:44px;height:44px;border-radius:9999px;border:4px solid rgba(234,242,238,.16);border-top-color:#14c37c;animation:circub-boot-spin .9s linear infinite}`;
const BOOT_SCRIPT = `(function(){
try{
var h=document.documentElement;
var done=false;
var reveal=function(){if(done)return;done=true;h.classList.add('circub-ready');h.classList.remove('circub-booting')};
var links=document.querySelectorAll('link[rel="stylesheet"]');
var pending=0;
var onOne=function(){pending--;if(pending<=0)reveal()};
for(var i=0;i<links.length;i++){var l=links[i];pending++;if(l.sheet){onOne();continue}l.addEventListener('load',onOne,{once:true});l.addEventListener('error',onOne,{once:true})}
if(pending<=0){pending=1;setTimeout(onOne,60)}
setTimeout(reveal,4000);
}catch(e){try{document.documentElement.classList.add('circub-ready')}catch(e2){}}
})();`;

const BOOT_NOSCRIPT = `#circub-boot{display:none!important}html.circub-booting body>*:not(#circub-boot){display:revert!important}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="circub-booting">
      <body
        className={`${geistSans.variable} antialiased bg-background text-foreground`}
      >
        {/* v260 BOOT SPLASH - SSR-gated (html.circub-booting) and inline-styled
            so the gate + splash work with zero CSS and zero JS. First in the
            body so it beats every other paint; <noscript> below unhides the
            app for no-JS visitors and crawlers. */}
        <style id="circub-boot-style" dangerouslySetInnerHTML={{ __html: BOOT_STYLE }} />
        <div id="circub-boot" role="status" aria-label="Mudayi is loading">
          <div className="circub-ring" />
          {/* v278: the boot mark is the user's real logo (logo-mark.png), not a letter tile */}
          <img src="/logo-mark.png" alt="" width={58} height={58} className="circub-mark" aria-hidden="true" />
          <b>Mudayi</b>
          <small>Loading local prices…</small>
        </div>
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: BOOT_NOSCRIPT }} />
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <ThemeProvider>
          {/* Sitewide structured data - server-rendered into every page's HTML */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
          />
          {children}
          <Toaster />
          <Analytics />
          <PwaRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
