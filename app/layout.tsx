import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { siteConfig } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { Header } from "@/components/Header";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { TopLoader } from "@/components/TopLoader";
import { organizationLd, websiteLd } from "@/lib/jsonld";
import { inter, playfair } from "./fonts";
import { getAllPosts } from "@/lib/posts";

/**
 * metadataBase makes every relative URL in child metadata (canonical, OG
 * images, etc.) resolve to an absolute URL — required for valid OG/Twitter tags.
 * The title template appends the brand to every page title automatically.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} - Baltic News, Analysis & Perspectives`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "Baltic Reporter",
    "Baltic news",
    "Estonia news",
    "Latvia news",
    "Lithuania news",
    "Baltic politics",
    "Baltic economy",
    "world news",
  ],
  applicationName: siteConfig.name,
  // Installable-PWA hints for iOS Safari: run full-screen ("capable"), use a
  // translucent status bar over our dark header, and label the home-screen icon.
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.shortName,
  },
  // News content carries phone-shaped numbers (dates, figures); stop iOS from
  // auto-linking them as tappable phone numbers.
  formatDetection: { telephone: false },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `${siteConfig.name} RSS Feed` },
      ],
    },
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} - Baltic News, Analysis & Perspectives`,
    description: siteConfig.description,
    url: siteConfig.url,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      // Let Google show full text/large image/video previews (best for news).
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification: {
    google: siteConfig.verification.google,
    other: siteConfig.verification.bing
      ? { "msvalidate.01": siteConfig.verification.bing }
      : {},
  },
  category: "news",
};

// Mobile viewport. Pinch-zoom is intentionally left enabled (no maximumScale /
// userScalable:false) so the site stays accessible — WCAG 1.4.4 and Lighthouse
// both penalise locking zoom. viewportFit:"cover" lets content fill the screen
// behind iOS notches when installed as a standalone PWA. themeColor tints the
// browser/PWA chrome and matches the manifest theme_color.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1e4d43",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const posts = await getAllPosts();
  const latestPosts = posts.slice(0, 6).map((p) => ({ title: p.title, slug: p.slug }));

  return (
    <html lang={siteConfig.lang} className={`${inter.variable} ${playfair.variable}`}>
      <head>
        {/* Site-wide structured data: shipped in the initial HTML for crawlers. */}
        <JsonLd data={[organizationLd(), websiteLd()]} />
        {/* Warm up analytics connections early without competing with LCP. */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body className="flex min-h-full flex-col">
        <ScrollToTop />
        <TopLoader />
        <Header latestPosts={latestPosts} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
          {children}
        </main>

        <SiteFooter />

        {/* Google Tag Manager */}
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-K3NBSMSQ"
          strategy="beforeInteractive"
        />
        <Script id="gtm-init" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>

        {/* Google Analytics (gtag.js). In the root layout, so it loads on every
            page — home, categories, articles, legal. GA4 enhanced measurement
            also auto-tracks client-side route changes (SPA navigations). */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${siteConfig.analyticsId}`}
          strategy="lazyOnload"
        />
        <Script id="gtag-init" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${siteConfig.analyticsId}');
          `}
        </Script>

        {/* Registers the PWA service worker (offline support + installability). */}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
