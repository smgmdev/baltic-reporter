import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, siteConfig } from "@/lib/site";

// Google News only reads articles published in the last 2 days, so this must
// stay fresh — revalidate frequently.
export const revalidate = 300;

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Google News sitemap at /news-sitemap.xml. Distinct from the standard sitemap:
 * it uses the <news:news> namespace and includes ONLY articles from the last
 * 48 hours — the window Google News indexes. Submit this URL in Search Console.
 */
export async function GET() {
  const all = await getAllPosts();
  const now = Date.now();
  const recent = all.filter(
    (p) => now - new Date(p.publishedAt).getTime() <= TWO_DAYS_MS,
  );

  const urls = recent
    .map((post) => {
      const url = absoluteUrl(`/article/${post.slug}`);
      return `  <url>
    <loc>${url}</loc>
    <news:news>
      <news:publication>
        <news:name>${xml(siteConfig.name)}</news:name>
        <news:language>${siteConfig.lang}</news:language>
      </news:publication>
      <news:publication_date>${new Date(post.publishedAt).toISOString()}</news:publication_date>
      <news:title>${xml(post.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
