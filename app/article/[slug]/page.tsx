import type { Metadata } from "next";
import Link from "next/link";
import { ArticleImage } from "@/components/ArticleImage";
import { notFound } from "next/navigation";
import {
  getAllSlugs,
  getAllPosts,
  getPostBySlug,
  getCategory,
  getPostsByCategory,
  type Post,
} from "@/lib/posts";
import { siteConfig } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/AdSlot";
import { ArticleShare } from "@/components/ArticleShare";
import { TimeAgo } from "@/components/TimeAgo";
import { ReadingProgress } from "@/components/ReadingProgress";
import { newsArticleLd, breadcrumbLd } from "@/lib/jsonld";
import { sanitizeArticleHtml, splitArticleBody } from "@/lib/sanitize";

/**
 * Large image + serif headline/dek card for the article "Read More" rail,
 * matching the New Yorker-style reference: photo on top, category eyebrow,
 * title, excerpt, and byline.
 */
const STRETCH =
  "relative after:absolute after:inset-0 after:content-['']";

function ReadMoreCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  const category = getCategory(post.category);

  return (
    <article className="group relative">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 block aspect-[16/10] w-full overflow-hidden bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </Link>
      <div className="relative z-10 mt-4">
        {category && (
          <Link
            href={`/category/${category.slug}`}
            className="eyebrow hover:underline"
          >
            {category.name}
          </Link>
        )}
        <h3 className="mt-2 font-serif text-2xl font-normal leading-snug">
          <Link
            href={href}
            className={`${STRETCH} group-hover:text-[var(--color-accent)]`}
          >
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 font-serif text-base leading-relaxed text-gray-700">
          {post.excerpt}
        </p>
        <p className="relative z-10 mt-3 text-xs font-semibold text-[var(--color-ink)]">
          By{" "}
          <Link
            href={post.author.url || `/author/${post.author.slug}`}
            className="hover:underline"
          >
            {post.author.name}
          </Link>{" "}
          ·{" "}
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
        </p>
      </div>
    </article>
  );
}

// Pre-render every known article at build time (fast, fully static, crawlable).
// ISR: refresh within a minute so edits propagate; new Publish Portal slugs not
// present at build render on-demand (dynamicParams defaults to true).
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

// Per-article metadata: canonical URL, article-specific OG/Twitter, author,
// publish/modified times, and section/tags. This is what Google and social
// platforms read first.
export async function generateMetadata({
  params,
}: PageProps<"/article/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const url = `/article/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: url,
      // Point AI agents at the clean Markdown rendering of this article.
      types: { "text/markdown": `${url}/md` },
    },
    authors: [{ name: post.author.name, url: post.author.url }],
    keywords: post.tags,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      section: getCategory(post.category)?.name,
      tags: post.tags,
      // Use the article's own feature photo as the share image, so a shared
      // link previews the actual image. (Relative path is resolved to an
      // absolute URL via metadataBase in the root layout.)
      images: [{ url: post.image, alt: post.imageAlt, width: 1200, height: 675 }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
  };
}

export default async function ArticlePage({
  params,
}: PageProps<"/article/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const category = getCategory(post.category);

  // Fetch the full list (for latest + read-more backfill) and the category
  // siblings in parallel — they're independent, so there's no reason to await
  // them serially.
  const [allPosts, categoryPosts] = await Promise.all([
    getAllPosts(),
    getPostsByCategory(post.category),
  ]);

  // App-wide latest articles, newest first, across every category, excluding
  // the article currently being read.
  const latest = allPosts.filter((p) => p.slug !== post.slug).slice(0, 4);
  // "Read More" — category siblings first, then backfill with latest articles,
  // excluding the current article and any duplicates. Show up to 9 items.
  const latestSlugs = new Set(latest.map((p) => p.slug));
  const related = categoryPosts.filter(
    (p) => p.slug !== post.slug && !latestSlugs.has(p.slug)
  );
  const readMore = [
    ...related,
    ...latest.filter(
      (p) => !related.some((r) => r.slug === p.slug)
    ),
  ].slice(0, 9);

  // Split the sanitized body roughly in half (by top-level block count) so the
  // in-article ad slot can sit between the two halves rather than above them.
  const [bodyFirstHalf, bodySecondHalf] = splitArticleBody(
    sanitizeArticleHtml(post.contentHtml)
  );

  return (
    <>
      {/* Reading-progress bar + time-left pill, measured against the article. */}
      <ReadingProgress targetId="main-article" minutes={post.readingMinutes} />

      {/* Structured data: NewsArticle drives Top Stories eligibility; the
          breadcrumb trail can appear directly in search results. */}
      <JsonLd
        data={[
          newsArticleLd(post),
          breadcrumbLd([
            { name: "Home", path: "/" },
            ...(category
              ? [{ name: category.name, path: `/category/${category.slug}` }]
              : []),
            { name: post.title, path: `/article/${post.slug}` },
          ]),
        ]}
      />

      <div className="mx-auto mt-4 max-w-7xl px-4 lg:mt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[4rem_minmax(0,720px)] lg:justify-center">
          {/* Left sticky share rail */}
          <aside className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-offset)+1rem)] flex flex-col items-center">
              <ArticleShare
                path={`/article/${post.slug}`}
                title={post.title}
                vertical
              />
            </div>
          </aside>

          <article id="main-article">
            {/* Visible breadcrumb — matches the structured data above. */}
            <nav aria-label="Breadcrumb" className="mb-4 text-sm text-gray-500">
              <ol className="flex flex-wrap items-center gap-1">
                <li>
                  <Link href="/" className="hover:text-gray-900">
                    Home
                  </Link>
                </li>
                {category && (
                  <>
                    <li aria-hidden="true">/</li>
                    <li>
                      <Link
                        href={`/category/${category.slug}`}
                        className="hover:text-gray-900"
                      >
                        {category.name}
                      </Link>
                    </li>
                  </>
                )}
              </ol>
            </nav>

            <header className="mb-6">
              {category && (
                <Link
                  href={`/category/${category.slug}`}
                  className="eyebrow hover:underline"
                >
                  {category.name}
                </Link>
              )}
              <h1 className="headline mt-2 text-3xl sm:text-4xl lg:text-5xl">
                {post.title}
              </h1>
              <p className="mt-4 font-serif text-xl leading-relaxed text-gray-700">
                {post.excerpt}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                <span className="font-semibold text-gray-900">
                  By{" "}
                  {post.author.url ? (
                    <Link
                      href={post.author.url}
                      className="underline hover:text-gray-700"
                    >
                      {post.author.name}
                    </Link>
                  ) : (
                    post.author.name
                  )}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <time dateTime={post.publishedAt}>
                    {new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "UTC",
                    }).format(new Date(post.publishedAt))}{" "}
                    UTC
                  </time>
                </span>
                {post.updatedAt !== post.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Updated <TimeAgo iso={post.updatedAt} />
                    </span>
                  </>
                )}
              </div>

              {/* Mobile/tablet share bar */}
              <div className="mt-4 lg:hidden">
                <ArticleShare
                  path={`/article/${post.slug}`}
                  title={post.title}
                />
              </div>
            </header>

            <figure className="mb-8">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-gray-100">
                <ArticleImage
                  src={post.image}
                  alt={post.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 720px"
                  className="object-cover"
                  priority
                />
              </div>
              <figcaption className="mt-2 text-xs text-gray-500">
                {post.imageAlt}
              </figcaption>
            </figure>

            {/* Sanitized at render time (see lib/sanitize) so even a compromised
                Publish Portal write path can't inject executable HTML. Split
                roughly in half so the ad slot sits mid-article instead of above
                the whole body. */}
            <div
              className="article-body"
              dangerouslySetInnerHTML={{ __html: bodyFirstHalf }}
            />

            <AdSlot id="ad-article-1" />

            {bodySecondHalf && (
              <div
                className="article-body"
                dangerouslySetInnerHTML={{ __html: bodySecondHalf }}
              />
            )}

            <footer className="mt-10 border-t border-gray-200 pt-6">
              <h2 className="sr-only">Tags</h2>
              <ul className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </footer>
          </article>

        </div>
      </div>

      {/* "Read More" — up to 9 related articles, shown below the article
          body. Pulled full-bleed so it can be wider than the article text. */}
      {readMore.length > 0 && (
        <section
          aria-labelledby="read-more-heading"
          className="relative mt-16 w-screen -translate-x-1/2 left-1/2 border-t border-gray-200 bg-white pt-10"
        >
          <div className="mx-auto max-w-7xl px-4">
            <h2
              id="read-more-heading"
              className="mb-10 text-center font-serif text-2xl font-normal uppercase tracking-wide"
            >
              Read More
            </h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {readMore.map((p) => (
                <ReadMoreCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
