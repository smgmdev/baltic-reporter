# Baltic Reporter — Next.js news channel

A production-ready Next.js 16 (App Router) starter tuned for **news/blog SEO** and
Google News / Top Stories eligibility. Built around the framework's native
Metadata API, file-based sitemaps/robots, and `next/og` image generation — no
SEO plugins required.

## What's included

| SEO surface | File | Notes |
|---|---|---|
| Canonical URLs + title templates | `app/layout.tsx`, per-page `generateMetadata` | `metadataBase` makes every relative URL absolute |
| Per-article metadata | `app/article/[slug]/page.tsx` | description, canonical, author, keywords, published/modified times |
| Open Graph + Twitter cards | layout + article metadata | `summary_large_image` |
| **Auto-generated social cards** | `app/opengraph-image.tsx`, `app/article/[slug]/opengraph-image.tsx` | branded 1200×630 PNG per article via `next/og` |
| **NewsArticle structured data** | `lib/jsonld.ts` | the key schema for Top Stories |
| BreadcrumbList, CollectionPage, Organization, WebSite | `lib/jsonld.ts` | rich results + sitelinks search box |
| `sitemap.xml` (with image entries) | `app/sitemap.ts` | homepage + categories + articles |
| **Google News sitemap** | `app/news-sitemap.xml/route.ts` | `<news:news>` namespace, last-48h window only |
| `robots.txt` | `app/robots.ts` | points at both sitemaps |
| RSS 2.0 feed | `app/feed.xml/route.ts` | linked via `<link rel="alternate">` |
| PWA manifest | `app/manifest.ts` | |
| `max-image-preview:large` etc. | `app/layout.tsx` robots | full snippet/preview for Googlebot |
| Security headers + modern image formats | `next.config.ts` | HSTS, nosniff, AVIF/WebP |
| Semantic HTML + `next/image` | components | Core Web Vitals friendly |

## Quick start

```bash
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Before going live — required

1. **Set your domain** in `.env.local`:
   ```
   NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com
   ```
   Everything (canonicals, sitemaps, OG URLs) derives from this.
2. **Edit `lib/site.ts`** — brand name, description, Twitter handle, publisher
   name/logo, and (optionally) Search Console verification env vars
   (`GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`).
3. **Replace the content source.** `lib/posts.ts` is an in-memory stand-in.
   Swap its function bodies for your CMS/DB/MDX — keep the signatures and every
   page + SEO surface keeps working untouched.
4. **Add real images.** The starter ships SVG placeholders in `public/images/`
   (and `next.config.ts` enables `dangerouslyAllowSVG` for them). When you move
   to real JPG/PNG/WebP photos you can remove that flag and add your image host
   to `images.remotePatterns`.
5. **Add icons** referenced by the manifest: `public/icon-192.png`,
   `public/icon-512.png` (and a real `app/favicon.ico`).

## Post-launch SEO checklist

- Submit `https://yourdomain.com/sitemap.xml` and `/news-sitemap.xml` in
  [Google Search Console](https://search.google.com/search-console).
- Apply to [Google News Publisher Center](https://publishercenter.google.com/).
- Validate structured data with the
  [Rich Results Test](https://search.google.com/test/rich-results).
- Keep `updatedAt` accurate on every edit — freshness drives news ranking.
- Keep headlines ≤110 chars (the JSON-LD `headline` is truncated to match
  Google's limit).
