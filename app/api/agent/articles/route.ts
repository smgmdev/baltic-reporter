import { getAllPosts, inCategory } from "@/lib/posts";
import { siteConfig } from "@/lib/site";
import { articleSummary, AGENT_JSON_HEADERS } from "@/lib/agent-api";

// GET /api/agent/articles — list + filter articles, newest first.
// Query: category, tag, q, since (ISO), limit (<=100), offset.
export const revalidate = 1800;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category")?.trim().toLowerCase();
  const tag = searchParams.get("tag")?.trim().toLowerCase();
  const q = searchParams.get("q")?.trim().toLowerCase();
  const since = searchParams.get("since")?.trim();

  const limit = clampInt(searchParams.get("limit"), 20, 1, 100);
  const offset = clampInt(searchParams.get("offset"), 0, 0, 100000);

  let posts = await getAllPosts(); // already newest-first

  if (category) posts = posts.filter((p) => inCategory(p, category));
  if (tag) posts = posts.filter((p) => p.tags.some((t) => t.toLowerCase() === tag));
  if (q) {
    posts = posts.filter((p) => {
      const hay = `${p.title} ${p.excerpt} ${p.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }
  if (since) {
    const t = Date.parse(since);
    if (!Number.isNaN(t)) {
      posts = posts.filter((p) => Date.parse(p.publishedAt) >= t);
    }
  }

  const total = posts.length;
  const page = posts.slice(offset, offset + limit);

  return Response.json(
    {
      site: {
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
      },
      query: { category, tag, q, since, limit, offset },
      total,
      count: page.length,
      articles: page.map(articleSummary),
    },
    { headers: AGENT_JSON_HEADERS },
  );
}

function clampInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number,
): number {
  const n = raw == null ? NaN : parseInt(raw, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
