/**
 * Content data layer — merges the static, hard-wired post list
 * (`posts-data.json`) with live posts from the database.
 *
 * The static list is the canonical historical content and always renders, even
 * if the database is unreachable (the DB read falls back to an empty list).
 * Posts created through the Publish Portal land in the `Post` table and are
 * merged in here, newest first, deduped by slug (static wins on collision).
 *
 * Pages that consume this layer set `export const revalidate` (ISR), so newly
 * published DB posts appear within the revalidation window without a rebuild.
 * New slugs not present at build time render on-demand (default dynamicParams).
 */
import postsData from "./posts-data.json";
import { cache } from "react";
import { prisma } from "@/lib/db";

export type Author = {
  name: string;
  /** Handle for /author/[slug] and JSON-LD. */
  slug: string;
  /** Site-relative URL to the public author page. */
  url?: string;
  bio?: string;
  /** Site-relative or absolute path to the author's avatar image. */
  avatar?: string;
};

export type Post = {
  slug: string;
  title: string;
  /** 1–2 sentence summary used for meta description, OG, RSS, and dek. */
  excerpt: string;
  /** Full article body as HTML. */
  contentHtml: string;
  /** Primary category slug; drives the breadcrumb and the NewsArticle section. */
  category: string;
  /** Optional extra category slugs this post also appears under (cross-posting). */
  categories?: string[];
  tags: string[];
  author: Author;
  /** ISO 8601 — first published. Critical for Google News freshness. */
  publishedAt: string;
  /** ISO 8601 — last meaningful edit. */
  updatedAt: string;
  /** Lead image, site-relative or absolute. */
  image: string;
  imageAlt: string;
  /** Optional photo credit shown under the feature image. */
  imageCredit?: string;
  readingMinutes: number;
};

/** Static posts, newest first. */
const STATIC_POSTS: Post[] = (postsData as Post[])
  .slice()
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

/** Static category taxonomy (drives nav, category pages, section columns). */
export const CATEGORIES: { slug: string; name: string; description: string }[] = [
  { slug: "politics", name: "Politics", description: "Baltic politics and government." },
  { slug: "economy", name: "Economy", description: "The Baltic economy and business." },
  { slug: "business", name: "Business", description: "Companies, markets, and entrepreneurship." },
  { slug: "society", name: "Society", description: "Daily life, demographics, and social trends." },
  { slug: "culture", name: "Culture", description: "Arts, language, heritage, and traditions." },
  { slug: "estonia", name: "Estonia", description: "News from Estonia." },
  { slug: "latvia", name: "Latvia", description: "News from Latvia." },
  { slug: "lithuania", name: "Lithuania", description: "News from Lithuania." },
  { slug: "russia-neighbours", name: "Russia & Neighbours", description: "Russia, Belarus, Ukraine, and the wider neighbourhood." },
  { slug: "eu-nato", name: "EU & NATO", description: "European Union, NATO, and transatlantic relations." },
  { slug: "energy", name: "Energy", description: "Energy security, renewables, and infrastructure." },
  { slug: "tech", name: "Tech", description: "Technology, startups, and digital policy." },
  { slug: "defence", name: "Defence", description: "Security, defence, and military affairs." },
  { slug: "migration", name: "Migration", description: "Immigration, emigration, and border issues." },
  { slug: "environment", name: "Environment", description: "Climate, nature, and environmental policy." },
  { slug: "health", name: "Health", description: "Healthcare and wellbeing." },
  { slug: "education", name: "Education", description: "Schools, universities, and research." },
  { slug: "travel", name: "Travel", description: "Travel and transport across the Baltic region." },
  { slug: "various", name: "Various", description: "Miscellaneous Baltic news." },
];

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

/** True if a post belongs to a category, by primary `category` or extra `categories`. */
export function inCategory(post: Post, slug: string): boolean {
  return post.category === slug || (post.categories?.includes(slug) ?? false);
}

// --- Data loading (static ∪ database) ---

type DbPostWithAuthor = {
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  category: string;
  categories: string[];
  tags: string[];
  image: string;
  imageAlt: string;
  imageCredit: string | null;
  readingMinutes: number;
  publishedAt: Date;
  updatedAt: Date;
  author: { name: string; handle: string; avatar: string | null; bio: string | null };
};

/** Map a database Post row to the public Post shape. */
function fromDb(p: DbPostWithAuthor): Post {
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    contentHtml: p.contentHtml,
    category: p.category,
    categories: p.categories?.length ? p.categories : undefined,
    tags: p.tags ?? [],
    author: {
      name: p.author.name,
      slug: p.author.handle,
      url: `/author/${p.author.handle}`,
      bio: p.author.bio ?? undefined,
      avatar: p.author.avatar ?? undefined,
    },
    publishedAt: p.publishedAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    image: p.image,
    imageAlt: p.imageAlt,
    imageCredit: p.imageCredit ?? undefined,
    readingMinutes: p.readingMinutes,
  };
}

/**
 * The shared Supabase Postgres project sits behind a connection pooler shared
 * by every site on this network. A burst of concurrent traffic across those
 * sites can transiently exhaust the pool or drop a connection; retrying a
 * failed read a few times, with a short pause, turns that blip into nothing
 * a reader ever sees instead of a page that renders as if the article does
 * not exist.
 */
async function withDbRetry<T>(fn: () => Promise<T>, tries = 5, delayMs = 1500): Promise<T> {
  const transient =
    /Can't reach database server|P1001|P1017|P2024|Closed|Connection refused|ECONNRESET|ETIMEDOUT|terminating connection|server closed the connection|Timed out fetching a new connection|connection pool/i;
  let lastErr: unknown;
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (!transient.test(msg) || attempt === tries - 1) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

/** All published DB posts for this brand, mapped; empty if the DB is down.
 *  Shows posts tagged for Media Broker Daily, plus legacy untagged posts
 *  (brand = null) created before per-brand separation existed. */
async function dbPosts(): Promise<{ posts: Post[]; ok: boolean }> {
  try {
    const rows = await withDbRetry(() =>
      prisma.post.findMany({
        // The On Demand portal historically wrote this brand as both
        // "balticreporter" and "baltic-reporter". Accept either so publishes
        // never silently disappear from the homepage.
        where: { brand: { in: ["baltic-reporter", "balticreporter"] } },
        orderBy: { publishedAt: "desc" },
        include: { author: { select: { name: true, handle: true, avatar: true, bio: true } } },
      }),
    );
    return { posts: rows.map(fromDb), ok: true };
  } catch (err) {
    // Never let a DB hiccup take down the public site — fall back to static.
    // `ok: false` tells the build-time memo not to cache this degraded result.
    console.error("[posts] DB read failed, serving static only:", err);
    return { posts: [], ok: false };
  }
}

/** Merge static + DB posts, dedupe by slug (static wins), newest first. */
async function readPosts(): Promise<{ posts: Post[]; ok: boolean }> {
  const { posts: fromDatabase, ok } = await dbPosts();
  const seen = new Set(STATIC_POSTS.map((p) => p.slug));
  const merged = [...STATIC_POSTS, ...fromDatabase.filter((p) => !seen.has(p.slug))];
  // A post authored (static or DB) with a publishedAt still in the future is
  // being scheduled, not published yet - readers, the RSS feed, and
  // aggregators that poll it (e.g. the Arcana Mace "Media On Demand" feed
  // rail) should not see it, or its pubDate, until that moment actually
  // arrives. Without this, publishedAt stops meaning "when this went live"
  // and a reader/aggregator can end up seeing "x minutes ago" for content
  // that in reality won't be live for hours.
  const now = Date.now();
  const eligible = merged.filter((p) => Date.parse(p.publishedAt) <= now);
  return { posts: eligible.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), ok };
}

/**
 * Every accessor below calls loadPosts, so without memoising it a build issues
 * one full posts-with-authors query per page — hundreds of identical reads that
 * saturate the connection pooler, leaving pages prerendered without their
 * database posts and making the build fail intermittently.
 *
 * Two levels, chosen so neither can serve stale content:
 *   - during a production build the data cannot change, so one read serves the
 *     whole build (per worker process);
 *   - at runtime, React's cache dedupes within a single render only, so a
 *     revalidation still re-reads the database and picks up new posts
 *     immediately.
 */
const isBuild = process.env.NEXT_PHASE === "phase-production-build";
let buildPosts: Promise<Post[]> | null = null;
const readPostsPerRender = cache(readPosts);

function loadPosts(): Promise<Post[]> {
  if (isBuild) {
    // Only a successful read is worth reusing. Caching a degraded one would
    // leave every remaining page in this worker missing its database posts.
    buildPosts ??= readPosts().then((r) => {
      if (!r.ok) buildPosts = null;
      return r.posts;
    });
    return buildPosts;
  }
  return readPostsPerRender().then((r) => {
    // A transient DB hiccup during an ISR background revalidation must not
    // overwrite the last good cached page with one silently missing every
    // DB-backed post (that's the "latest articles don't show up" glitch) -
    // throwing makes Next.js discard this attempt and keep serving the
    // previous successful render until the next revalidation succeeds.
    if (!r.ok) throw new Error("Post read degraded (DB unreachable); keeping previous cache");
    return r.posts;
  });
}


// --- Public API (async to preserve call-site signatures) ---

export async function getAllPosts(): Promise<Post[]> {
  return loadPosts();
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const posts = await loadPosts();
  return posts.find((p) => p.slug === slug);
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const posts = await loadPosts();
  return posts.filter((p) => inCategory(p, category));
}

export async function getPostsByAuthor(handle: string): Promise<Post[]> {
  const posts = await loadPosts();
  return posts.filter((p) => p.author.slug === handle);
}

export async function getAllSlugs(): Promise<string[]> {
  const posts = await loadPosts();
  return posts.map((p) => p.slug);
}

export type AuthorProfile = {
  name: string;
  handle: string;
  avatar?: string;
  bio?: string;
};

/** Authors derived from the posts they've written. */
function authorProfiles(posts: Post[]): AuthorProfile[] {
  const byHandle = new Map<string, AuthorProfile>();
  for (const p of posts) {
    if (!byHandle.has(p.author.slug)) {
      byHandle.set(p.author.slug, {
        name: p.author.name,
        handle: p.author.slug,
        avatar: p.author.avatar,
        bio: p.author.bio,
      });
    }
  }
  return [...byHandle.values()];
}

export async function getAuthorByHandle(
  handle: string,
): Promise<AuthorProfile | undefined> {
  const posts = await loadPosts();
  return authorProfiles(posts).find((a) => a.handle === handle);
}

export async function getAllAuthorHandles(): Promise<string[]> {
  const posts = await loadPosts();
  return authorProfiles(posts).map((a) => a.handle);
}

/** Lightweight, serializable record for client-side search. */
export type SearchDoc = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  tags: string[];
  publishedAt: string;
};

export async function getSearchIndex(): Promise<SearchDoc[]> {
  const posts = await getAllPosts();
  return posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    categoryName: getCategory(p.category)?.name ?? p.category,
    tags: p.tags,
    publishedAt: p.publishedAt,
  }));
}
