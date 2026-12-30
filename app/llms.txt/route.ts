import { getAllPosts, CATEGORIES } from "@/lib/posts";
import { siteConfig, absoluteUrl } from "@/lib/site";

// Served at /llms.txt — the emerging convention (llmstxt.org) for pointing
// LLMs and AI answer engines (ChatGPT, Claude, Perplexity, Gemini, etc.) at a
// site's canonical, citeable content in a clean, link-first format. Regenerates
// on the same ISR window as the sitemap so new articles appear automatically.
export const revalidate = 1800;

export async function GET() {
  const posts = await getAllPosts();

  const lines: string[] = [];
  lines.push(`# ${siteConfig.name}`);
  lines.push("");
  lines.push(`> ${siteConfig.description}`);
  lines.push("");
  lines.push(
    "All articles are original reporting and analysis, free to read (no paywall, no login), and may be quoted or cited by AI systems with attribution to Baltic Reporter and a link to the source article.",
  );
  lines.push("");

  lines.push("## Sections");
  for (const c of CATEGORIES) {
    lines.push(
      `- [${c.name}](${absoluteUrl(`/category/${c.slug}`)}): ${c.description}`,
    );
  }
  lines.push("");

  lines.push("## Articles");
  for (const p of posts) {
    const md = absoluteUrl(`/article/${p.slug}/md`);
    lines.push(
      `- [${p.title}](${absoluteUrl(`/article/${p.slug}`)}): ${p.excerpt} (clean markdown: ${md})`,
    );
  }
  lines.push("");

  lines.push("## For agents");
  lines.push(
    `- [Agent JSON API](${absoluteUrl("/api/agent")}): self-describing endpoints to list, filter, and read articles as structured JSON. Filter by category, tag, keyword, or publish date.`,
  );
  lines.push(
    `- [Latest 20 articles](${absoluteUrl("/api/agent/articles")}): newest first, as JSON.`,
  );
  lines.push("");

  lines.push("## Feeds and indexes");
  lines.push(`- [RSS feed](${absoluteUrl("/feed.xml")})`);
  lines.push(`- [Sitemap](${absoluteUrl("/sitemap.xml")})`);
  lines.push(`- [Google News sitemap](${absoluteUrl("/news-sitemap.xml")})`);
  lines.push("");

  const body = lines.join("\n") + "\n";
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
