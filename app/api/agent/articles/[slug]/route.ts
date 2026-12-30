import { getPostBySlug, getAllSlugs } from "@/lib/posts";
import { articleDetail, AGENT_JSON_HEADERS } from "@/lib/agent-api";

// GET /api/agent/articles/{slug} — full article as structured JSON, with the
// body rendered as Markdown for direct agent consumption.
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
    return Response.json({ error: "not_found", slug }, { status: 404 });
  }
  return Response.json(articleDetail(post), { headers: AGENT_JSON_HEADERS });
}
