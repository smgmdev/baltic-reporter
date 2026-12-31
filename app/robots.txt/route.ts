import { siteConfig } from "@/lib/site";

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "anthropic-ai",
  "Claude-Web",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "cohere-ai",
  "Meta-ExternalAgent",
  "CCBot",
];

export const dynamic = "force-dynamic";

export async function GET() {
  const robots = `User-Agent: *
Allow: /
Allow: /api/agent
Disallow: /api/
Disallow: /search

${AI_CRAWLERS.map((ua) => `User-Agent: ${ua}`).join("\n")}
Allow: /
Allow: /api/agent
Disallow: /api/
Disallow: /search

Sitemap: ${siteConfig.url}/sitemap.xml
Sitemap: ${siteConfig.url}/news-sitemap.xml
Host: ${siteConfig.url}
`;

  return new Response(robots, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
