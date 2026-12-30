import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// This Next version uses a single `proxy.ts` in place of `middleware.ts`. Two
// edge behaviours are combined here. NOTE: an external Media on Demand sync may
// periodically drop a `middleware.ts` into this repo with the ghost-redirect
// logic; because both files cannot coexist in this Next version, that logic is
// kept here in proxy.ts and any stray middleware.ts must be removed.
//
// 1. Ghost redirect — the Media on Demand control plane may redirect this whole
//    channel OR a single article. We send host + path and it decides (a
//    per-article redirect wins over a whole-channel one). Fail-open, cached
//    in-memory per host+path so the control plane is polled at most once per
//    CACHE_MS rather than on every request.
//
// 2. Content negotiation for AI agents — `Accept: text/markdown` on an article
//    page serves the clean Markdown variant at /article/<slug>/md.
//
// 3. Real 404 status for a missing article — /article/[slug] streams its
//    response, and a streamed page can't change its HTTP status once notFound()
//    fires deep in the render (it always ships 200 + noindex, per Next's own
//    docs on streaming status codes). The control plane already knows whether
//    the slug exists (same call as the redirect check above), so when it
//    reports notFound we short-circuit here with a real, non-streamed 404
//    before the page ever renders. Real visitors never see this — they only
//    hit it for a slug with no matching post, which is already a dead link.
const CONTROL = "https://ondemand.arcanamace.com/api/ghost";
const CACHE_MS = 15000;
const cache = new Map<string, { url: string | null; notFound: boolean; exp: number }>();

function notFoundResponse(): NextResponse {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found | Baltic Reporter</title><meta name="robots" content="noindex,follow"></head><body style="font-family:-apple-system,Helvetica,Arial,sans-serif;text-align:center;padding:6rem 1.5rem;color:#111"><p style="font-size:.875rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#1d4ed8">404</p><h1 style="margin-top:.5rem;font-size:1.875rem;font-weight:800">This page doesn&rsquo;t exist</h1><p style="margin-top:.75rem;color:#4b5563">The article may have moved or been removed.</p><a href="/" style="margin-top:1.5rem;display:inline-block;border-radius:.375rem;background:#111827;padding:.625rem 1.25rem;font-size:.875rem;font-weight:500;color:#fff;text-decoration:none">Back to the homepage</a></body></html>`,
    { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

export async function proxy(request: NextRequest) {
  try {
    const host = request.headers.get("host") || "";
    const path = request.nextUrl.pathname;
    const key = host + "\n" + path;
    let hit = cache.get(key);
    if (!hit || hit.exp < Date.now()) {
      const r = await fetch(`${CONTROL}?host=${encodeURIComponent(host)}&path=${encodeURIComponent(path)}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      });
      const data = r.ok ? ((await r.json()) as { redirect?: string | null; notFound?: boolean }) : { redirect: null, notFound: false };
      if (cache.size > 1000) cache.clear();
      hit = { url: data.redirect || null, notFound: !!data.notFound, exp: Date.now() + CACHE_MS };
      cache.set(key, hit);
    }
    if (hit.url) return NextResponse.redirect(hit.url, 307);
    if (hit.notFound) return notFoundResponse();
  } catch {
    // fail open
  }

  const accept = request.headers.get("accept") || "";
  if (
    accept.includes("text/markdown") &&
    /^\/article\/[^/]+\/?$/.test(request.nextUrl.pathname)
  ) {
    const url = request.nextUrl.clone();
    url.pathname = `${url.pathname.replace(/\/$/, "")}/md`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/|favicon|robots|sitemap|.*\\.).*)"],
};
