import { CATEGORIES } from "@/lib/posts";
import { siteConfig, absoluteUrl } from "@/lib/site";
import { AGENT_JSON_HEADERS } from "@/lib/agent-api";

// Self-describing manifest for the agent JSON API, served at /api/agent. Lets an
// agent discover the available endpoints and query parameters without guessing.
export const revalidate = 1800;

export async function GET() {
  const base = absoluteUrl("/api/agent");
  const manifest = {
    site: {
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
    },
    description:
      "Structured JSON API for AI agents and aggregators to find and read Baltic Reporter news. All content is original and free to cite with attribution and a link to the canonical URL.",
    endpoints: {
      articles: {
        url: `${base}/articles`,
        method: "GET",
        description: "List and filter articles, newest first.",
        query: {
          category: "Filter by category slug (see categories below).",
          tag: "Filter by exact tag.",
          q: "Full-text match on title, excerpt, and tags.",
          since: "ISO 8601 date/time; only articles published on or after it.",
          limit: "Max items to return (default 20, max 100).",
          offset: "Number of items to skip for pagination (default 0).",
        },
      },
      article: {
        url: `${base}/articles/{slug}`,
        method: "GET",
        description:
          "Full article as structured JSON, including the body as Markdown.",
      },
    },
    categories: CATEGORIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description,
    })),
    related: {
      llmsTxt: absoluteUrl("/llms.txt"),
      rss: absoluteUrl("/feed.xml"),
      sitemap: absoluteUrl("/sitemap.xml"),
      newsSitemap: absoluteUrl("/news-sitemap.xml"),
    },
  };
  return Response.json(manifest, { headers: AGENT_JSON_HEADERS });
}
