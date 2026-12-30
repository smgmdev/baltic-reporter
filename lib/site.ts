/**
 * Central site configuration. Every SEO surface (metadata, sitemap, RSS,
 * JSON-LD, OG images) reads from here so there is a single source of truth.
 */

/** The live production domain. Canonical URLs, the sitemap, OG tags, and
 * JSON-LD must all use this — never the per-deploy *.vercel.app URL, or Google
 * rejects the sitemap with "URL not allowed" (cross-domain). */
const PRODUCTION_URL = "https://balticreporter.com";

function resolveSiteUrl(): string {
  // 1. Explicit override always wins.
  // 2. On the Vercel *production* deployment, force the real domain even if the
  //    env var was never set (VERCEL_URL there is the ugly deployment host).
  // 3. Vercel preview deployments: use their unique URL so previews self-link.
  // 4. Local dev fallback.
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_ENV === "production" ? PRODUCTION_URL : undefined) ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
    "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export const siteConfig = {
  /** Canonical origin, e.g. https://www.yournewssite.com */
  url: resolveSiteUrl(),
  name: "Baltic Reporter",
  /** Short brand name used in OG/Twitter site name */
  shortName: "Baltic Reporter",
  description:
    "Baltic news, analysis, and perspectives on politics, economy, society, and world affairs.",
  locale: "en_US",
  /** BCP-47 language for <html lang> */
  lang: "en",
  /** Google Analytics 4 measurement ID (gtag.js). */
  analyticsId: "G-TSRF1EMMR2",
  /** Organisation/publisher info used in JSON-LD */
  publisher: {
    name: "Baltic Reporter",
    /** Square or wide logo, absolute path under /public */
    logo: "/logo.svg",
    logoWidth: 600,
    logoHeight: 60,
  },
  /** Search-console verification tokens (optional) */
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    bing: process.env.BING_SITE_VERIFICATION,
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Build an absolute URL from a site-relative path or return an already-absolute URL. */
export function absoluteUrl(path = ""): string {
  if (!path) return siteConfig.url;
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
