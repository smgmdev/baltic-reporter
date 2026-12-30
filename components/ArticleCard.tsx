import Link from "next/link";
import { ArticleImage } from "@/components/ArticleImage";
import type { Post } from "@/lib/posts";
import { getCategory } from "@/lib/posts";
import { TimeAgo } from "@/components/TimeAgo";

type Variant = "hero" | "card" | "row";

// Makes the title link's invisible ::after overlay cover the whole (relative)
// card, so a click anywhere on the card navigates to the article.
const STRETCH = "after:absolute after:inset-0 after:content-['']";

function Eyebrow({ post }: { post: Post }) {
  const category = getCategory(post.category);
  if (!category) return null;
  // relative z-10 keeps the category link clickable above the stretched overlay.
  return (
    <Link
      href={`/category/${category.slug}`}
      className="eyebrow relative z-10 hover:underline"
    >
      {category.name}
    </Link>
  );
}

function Byline({ post }: { post: Post }) {
  return (
    <p className="mt-2 text-xs text-gray-500">
      {post.author.name} · <TimeAgo iso={post.publishedAt} />
    </p>
  );
}

/**
 * Article teaser with three editorial layouts:
 *  - "hero": large lead story with image
 *  - "card": image-top grid card
 *  - "row": compact, text-only headline for list rails (hairline divider)
 *
 * The whole card is clickable (stretched link), and hovering anywhere on it
 * highlights the headline.
 */
export function ArticleCard({
  post,
  variant = "card",
  priority = false,
  showExcerpt = true,
}: {
  post: Post;
  variant?: Variant;
  priority?: boolean;
  showExcerpt?: boolean;
}) {
  const href = `/article/${post.slug}`;

  if (variant === "row") {
    return (
      <article className="group relative border-t border-[var(--color-hair)] py-3 first:border-t-0 first:pt-0">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 z-0"
        />
        <Eyebrow post={post} />
        <h3 className="headline relative z-10 mt-1 text-base">
          <Link
            href={href}
            className={`${STRETCH} group-hover:text-[var(--color-accent)]`}
          >
            {post.title}
          </Link>
        </h3>
        <Byline post={post} />
      </article>
    );
  }

  if (variant === "hero") {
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
          className="relative z-10 block aspect-[16/9] w-full bg-gray-100"
        >
          <ArticleImage
            src={post.image}
            alt={post.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
            priority={priority}
          />
        </Link>
        <div className="relative z-10 mt-3">
          <Eyebrow post={post} />
          <h2 className="headline mt-1 text-3xl sm:text-4xl">
            <Link
              href={href}
              className={`${STRETCH} group-hover:text-[var(--color-accent)]`}
            >
              {post.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-2xl font-serif text-[15px] leading-relaxed text-gray-700">
            {post.excerpt}
          </p>
          <Byline post={post} />
        </div>
      </article>
    );
  }

  // "card"
  return (
    <article className="group relative flex flex-col">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 block aspect-[16/9] w-full bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
          priority={priority}
        />
      </Link>
      <div className="relative z-10 mt-3 flex flex-1 flex-col">
        <Eyebrow post={post} />
        <h3 className="headline mt-1 text-lg">
          <Link
            href={href}
            className={`${STRETCH} group-hover:text-[var(--color-accent)]`}
          >
            {post.title}
          </Link>
        </h3>
        {showExcerpt && (
          <p className="mt-1.5 font-serif text-sm leading-relaxed text-gray-600">
            {post.excerpt}
          </p>
        )}
        <Byline post={post} />
      </div>
    </article>
  );
}
