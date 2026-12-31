import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

/**
 * On-demand cache purge. Lets a content change (publish or delete via the On
 * Demand portal, or a manual edit) refresh the affected pages immediately,
 * instead of waiting for the ISR timer.
 *
 * Usage:
 *   POST /api/revalidate?secret=XXX               -> refresh home + listings
 *   POST /api/revalidate?secret=XXX&slug=my-slug  -> also refresh that article
 *   POST /api/revalidate?secret=XXX&path=/about   -> also refresh a specific path
 */
export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const revalidated: string[] = [];

  revalidatePath("/");
  revalidated.push("/");
  revalidatePath("/category/[category]", "page");
  revalidated.push("/category/*");
  revalidatePath("/author/[handle]", "page");
  revalidated.push("/author/*");

  for (const p of ["/feed.xml", "/sitemap.xml", "/news-sitemap.xml"]) {
    revalidatePath(p);
    revalidated.push(p);
  }

  const slug = req.nextUrl.searchParams.get("slug");
  if (slug) {
    revalidatePath(`/article/${slug}`);
    revalidated.push(`/article/${slug}`);
  }

  const path = req.nextUrl.searchParams.get("path");
  if (path) {
    revalidatePath(path);
    revalidated.push(path);
  }

  return NextResponse.json({ revalidated, at: new Date().toISOString() });
}
