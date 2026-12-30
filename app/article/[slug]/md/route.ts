import { getPostBySlug, getAllSlugs, getCategory } from "@/lib/posts";
import { siteConfig, absoluteUrl } from "@/lib/site";
import { htmlToMarkdown } from "@/lib/markdown";

// Served at /article/<slug>/md — a clean Markdown rendering of the article for
// LLMs and AI agents that would rather consume plain text than parse HTML/JS.
// Advertised from /llms.txt and via a rel="alternate" link on the HTML page.
export const revalidate = 1800;

export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return new Response("Not found", { status: 404 });
  }

  const canonical = absoluteUrl(`/article/${post.slug}`);
  const section = getCategory(post.category)?.name ?? post.category;

  const md = [
    `# ${post.title}`,
    "",
    `> ${post.excerpt}`,
    "",
    `- Source: ${siteConfig.name}`,
    `- Canonical URL: ${canonical}`,
    `- Author: ${post.author.name}`,
    `- Section: ${section}`,
    `- Published: ${post.publishedAt}`,
    `- Updated: ${post.updatedAt}`,
    post.tags.length ? `- Tags: ${post.tags.join(", ")}` : null,
    "",
    "---",
    "",
    htmlToMarkdown(post.contentHtml),
    "",
    "---",
    "",
    `Originally published by ${siteConfig.name}. Free to cite with attribution and a link to ${canonical}.`,
    "",
  ]
    .filter((l) => l !== null)
    .join("\n");

  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
      // The same /article/<slug> URL can return HTML or Markdown depending on
      // the Accept header, so caches must key on it.
      Vary: "Accept",
    },
  });
}
