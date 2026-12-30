import Link from "next/link";
import { ArticleImage } from "@/components/ArticleImage";
import type { Post } from "@/lib/posts";
import { getCategory } from "@/lib/posts";
import { formatDate } from "@/lib/format";

/** Compact thumbnail + headline item used in the article sidebar lists. */
function SidebarItem({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  const category = getCategory(post.category);
  return (
    <article className="group relative flex gap-3 border-t border-[var(--color-hair)] py-3 first:border-t-0 first:pt-0">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 aspect-square w-20 shrink-0 overflow-hidden rounded bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="80px"
          className="object-cover"
        />
      </Link>
      <div className="relative z-10 min-w-0">
        {category && (
          <span className="eyebrow">{category.name}</span>
        )}
        <h3 className="headline mt-0.5 text-sm leading-snug">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] group-hover:text-[var(--color-accent)]"
          >
            {post.title}
          </Link>
        </h3>
        <time
          dateTime={post.publishedAt}
          className="mt-1 block text-xs text-gray-500"
        >
          {formatDate(post.publishedAt)}
        </time>
      </div>
    </article>
  );
}

function SidebarSection({
  id,
  title,
  posts,
}: {
  id: string;
  title: string;
  posts: Post[];
}) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <div className="mb-3">
        <h2
          id={id}
          className="font-serif text-sm font-normal uppercase tracking-wide"
        >
          {title}
        </h2>
      </div>
      <div>
        {posts.map((p) => (
          <SidebarItem key={p.slug} post={p} />
        ))}
      </div>
    </section>
  );
}

/** Right-hand article rail: latest articles. */
export function ArticleSidebar({ latest }: { latest: Post[] }) {
  return (
    <aside className="mt-12 flex flex-col gap-10 lg:mt-0 lg:sticky lg:top-[var(--header-offset)] lg:self-start">
      <SidebarSection id="latest-heading" title="Latest Articles" posts={latest} />
    </aside>
  );
}
