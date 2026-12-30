import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { siteConfig } from "@/lib/site";

/**
 * On-demand cache purge. Lets a content change (publish or delete via the On
 * Demand portal, or a manual edit) refresh the affected pages immediately,
 * instead of waiting for the ISR timer.
 *
 * Usage:
 *   POST /api/revalidate?secret=XXX               -> refresh home + all listings
 *   POST /api/revalidate?secret=XXX&slug=my-slug  -> also refresh that article
 *   POST /api/revalidate?secret=XXX&path=/about   -> also refresh a specific path
 *
 * Protected by REVALIDATE_SECRET so only trusted callers can purge.
 */
const INDEXNOW_KEY = "8850fecc7bdb669548af8630f94a4b6a";

async function submitToIndexNow(urls: string[]): Promise<number | null> {
  const site = siteConfig.url;
  if (!site || urls.length === 0) return null;
  try {
    const res = await fetch("https://www.bing.com/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(site).host,
        key: INDEXNOW_KEY,
        keyLocation: `${site}/${INDEXNOW_KEY}.txt`,
        urlList: urls,
      }),
    });
    return res.status;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const site = siteConfig.url;
  const indexNowUrls: string[] = [];

  const revalidated: string[] = [];

  // Home and every listing page (categories + authors) hold article lists,
  // so any content change can affect them.
  revalidatePath("/");
  revalidated.push("/");
  revalidatePath("/category/[category]", "page");
  revalidated.push("/category/*");
  revalidatePath("/author/[handle]", "page");
  revalidated.push("/author/*");

  // A specific article (e.g. the one just published or deleted).
  const slug = req.nextUrl.searchParams.get("slug");
  if (slug) {
    revalidatePath(`/article/${slug}`);
    revalidated.push(`/article/${slug}`);
    if (site) indexNowUrls.push(`${site}/article/${slug}`);
  }

  // Any other explicit path.
  const path = req.nextUrl.searchParams.get("path");
  if (path) {
    revalidatePath(path);
    revalidated.push(path);
    if (site) indexNowUrls.push(`${site}${path.startsWith("/") ? path : `/${path}`}`);
  }

  const indexNowStatus = await submitToIndexNow(indexNowUrls);

  return NextResponse.json({
    revalidated,
    indexNow: { submitted: indexNowUrls, status: indexNowStatus },
    at: new Date().toISOString(),
  });
}
