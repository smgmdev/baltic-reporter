import Link from "next/link";
import { ArticleImage } from "@/components/ArticleImage";
import { AdSlot } from "@/components/AdSlot";
import { getAllPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { JsonLd } from "@/components/JsonLd";
import { collectionPageLd } from "@/lib/jsonld";
import { TimeAgo } from "@/components/TimeAgo";

// Revalidate the homepage every minute so Publish Portal articles surface fast.
export const revalidate = 60;

/** Large HuffPost-style headline link. */
function HeadlineLink({
  post,
  size = "large",
  color = "black",
}: {
  post: Post;
  size?: "large" | "medium" | "small";
  color?: "black" | "blue" | "red" | "teal";
}) {
  const href = `/article/${post.slug}`;
  const colorClasses = {
    black: "text-black hover:text-black/80",
    blue: "text-[#1a56db] hover:text-[#1a56db]/80",
    red: "text-[#c41e3a] hover:text-[#c41e3a]/80",
    teal: "text-[#1e4d43] hover:text-[#1e4d43]/80",
  };
  const sizeClasses = {
    large: "text-4xl font-extrabold uppercase italic leading-[0.95] sm:text-5xl lg:text-6xl",
    medium: "text-2xl font-extrabold uppercase italic leading-[1] sm:text-3xl lg:text-4xl",
    small: "text-base font-bold leading-snug",
  };

  return (
    <h2 className={`${sizeClasses[size]} ${colorClasses[color]}`}>
      <Link href={href}>{post.title}</Link>
    </h2>
  );
}

/** Thumbnail + headline item for the right sidebar. */
function SidebarStory({ post, tag }: { post: Post; tag?: string }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group flex gap-3 border-b border-gray-200 py-4 last:border-0">
      <Link
        href={href}
        aria-label={post.title}
        className="relative block aspect-square w-20 shrink-0 overflow-hidden bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="80px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-col">
        {tag && (
          <span className="mb-1 w-fit bg-[#1e4d43] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {tag}
          </span>
        )}
        <h3 className="text-sm font-bold leading-snug text-black hover:underline">
          <Link href={href}>{post.title}</Link>
        </h3>
      </div>
    </article>
  );
}

/** HuffPost-style top section: large lead story + two sub-headlines + image,
 *  with a right-hand sidebar of thumbnail stories. */
function TopSection({ posts }: { posts: Post[] }) {
  const lead = posts[0];
  const secondary = posts[1];
  const tertiary = posts[2];
  const sidebar = posts.slice(3, 9);

  if (!lead) return null;

  const leadHref = `/article/${lead.slug}`;

  return (
    <section className="relative -mt-6 w-screen -translate-x-1/2 left-1/2 bg-white py-8">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[1fr_340px]">
        {/* Main column */}
        <div className="flex flex-col gap-5">
          <HeadlineLink post={lead} size="large" color="black" />

          {secondary && <HeadlineLink post={secondary} size="medium" color="blue" />}

          {tertiary && <HeadlineLink post={tertiary} size="medium" color="red" />}

          <Link
            href={leadHref}
            aria-label={lead.title}
            className="relative block aspect-[16/9] w-full overflow-hidden bg-gray-100"
          >
            <ArticleImage
              src={lead.image}
              alt={lead.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 65vw"
              className="object-cover"
              priority
            />
          </Link>

          <div>
            <h2 className="font-sans text-2xl font-extrabold uppercase italic tracking-tight text-black sm:text-3xl">
              Latest Updates...
            </h2>
          </div>
        </div>

        {/* Right sidebar */}
        <aside className="border-l border-gray-200 pl-0 lg:pl-8">
          <h2 className="mb-2 font-sans text-lg font-extrabold uppercase tracking-tight text-black">
            Trending Now
          </h2>
          <div className="divide-y divide-gray-200">
            {sidebar.map((post, i) => (
              <SidebarStory
                key={post.slug}
                post={post}
                tag={i === 0 ? "Top Story" : i === 2 ? "Must Read" : undefined}
              />
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

/** Horizontal highlight card for the Latest News section. */
function HorizontalCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group flex flex-col gap-4 sm:flex-row">
      <Link
        href={href}
        aria-label={post.title}
        className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-gray-100 sm:w-2/5"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, 30vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-col justify-center">
        <h3 className="font-sans text-xl font-bold leading-snug text-black sm:text-2xl">
          <Link href={href} className="hover:text-[var(--color-accent)]">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 font-sans text-xs font-semibold text-gray-500">
          <TimeAgo iso={post.publishedAt} />
        </p>
      </div>
    </article>
  );
}

/** Standard image-above-title card for the Latest News grid. */
function NewsCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group">
      <Link
        href={href}
        aria-label={post.title}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <h3 className="mt-3 font-sans text-sm font-bold leading-snug text-black sm:text-base">
        <Link href={href} className="hover:text-[var(--color-accent)]">
          {post.title}
        </Link>
      </h3>
      <p className="mt-1 font-sans text-[10px] font-semibold text-gray-500">
        <TimeAgo iso={post.publishedAt} />
      </p>
    </article>
  );
}

/** Right-hand sidebar list for the Latest News section. */
function LatestNewsSidebar({ posts, title }: { posts: Post[]; title: string }) {
  return (
    <aside className="pt-4">
      <h2 className="mb-3 font-sans text-sm font-extrabold uppercase tracking-[0.15em] text-black">
        {title}
      </h2>
      <div className="divide-y divide-gray-200">
        {posts.map((post) => (
          <article key={post.slug} className="group flex gap-3 py-4">
            <Link
              href={`/article/${post.slug}`}
              aria-label={post.title}
              className="relative block aspect-square w-20 shrink-0 overflow-hidden bg-gray-100"
            >
              <ArticleImage
                src={post.image}
                alt={post.imageAlt}
                fill
                sizes="80px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
            <h3 className="font-sans text-sm font-bold leading-snug text-black hover:underline">
              <Link href={`/article/${post.slug}`}>{post.title}</Link>
            </h3>
          </article>
        ))}
      </div>
    </aside>
  );
}

/** Latest News block matching the requested reference layout:
 *  main column with a horizontal highlight + 4-column grid on the left,
 *  and a thumbnail-list sidebar on the right. */
function LatestNewsSection({ posts }: { posts: Post[] }) {
  const horizontal = posts[0];
  const grid = posts.slice(1, 13);
  const sidebar = posts.slice(13, 21);

  if (!horizontal) return null;

  return (
    <section className="mt-12">
      <div className="mb-5 border-b border-black">
        <h2 className="inline-block border-b-2 border-black pb-2 font-sans text-sm font-extrabold uppercase tracking-[0.15em] text-black">
          Latest News
        </h2>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <HorizontalCard post={horizontal} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {grid.map((post) => (
              <NewsCard key={post.slug} post={post} />
            ))}
          </div>
        </div>

        <LatestNewsSidebar posts={sidebar} title="Trending" />
      </div>
    </section>
  );
}

/** Section header with an underline rule matching the Latest News header. */
function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-5 border-b border-black">
      <h2 className="inline-block border-b-2 border-black pb-2 font-sans text-sm font-extrabold uppercase tracking-[0.15em] text-black">
        {title}
      </h2>
    </div>
  );
}

/** Large vertical feature card for the What’s Happening section. */
function BigVerticalCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group flex flex-col">
      <Link
        href={href}
        aria-label={post.title}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <h3 className="mt-4 font-sans text-xl font-extrabold leading-tight text-black sm:text-2xl">
        <Link href={href} className="hover:text-[var(--color-accent)]">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 font-sans text-xs font-semibold text-gray-500">
        <TimeAgo iso={post.publishedAt} />
      </p>
    </article>
  );
}

/** Compact horizontal card (image left, title right). */
function CompactHorizontalCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group flex gap-4">
      <Link
        href={href}
        aria-label={post.title}
        className="relative block aspect-[16/10] w-1/3 shrink-0 overflow-hidden bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 1024px) 30vw, 15vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-col justify-center">
        <h3 className="font-sans text-base font-bold leading-snug text-black sm:text-lg">
          <Link href={href} className="hover:text-[var(--color-accent)]">
            {post.title}
          </Link>
        </h3>
        <p className="mt-1 font-sans text-[10px] font-semibold text-gray-500">
          <TimeAgo iso={post.publishedAt} />
        </p>
      </div>
    </article>
  );
}

/** Compact image-above-title card for the middle grid. */
function CompactNewsCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group">
      <Link
        href={href}
        aria-label={post.title}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 15vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <h3 className="mt-2 font-sans text-sm font-bold leading-snug text-black">
        <Link href={href} className="hover:text-[var(--color-accent)]">
          {post.title}
        </Link>
      </h3>
      <p className="mt-1 font-sans text-[10px] font-semibold text-gray-500">
        <TimeAgo iso={post.publishedAt} />
      </p>
    </article>
  );
}

/** Right-hand sidebar list used in the What’s Happening section. */
function WhatsHappeningSidebar({ posts, title }: { posts: Post[]; title: string }) {
  return (
    <aside className="pt-4">
      <h2 className="mb-3 font-sans text-sm font-extrabold uppercase tracking-[0.15em] text-black">
        {title}
      </h2>
      <div className="divide-y divide-gray-200">
        {posts.map((post) => (
          <article key={post.slug} className="group flex gap-3 py-4">
            <Link
              href={`/article/${post.slug}`}
              aria-label={post.title}
              className="relative block aspect-square w-20 shrink-0 overflow-hidden bg-gray-100"
            >
              <ArticleImage
                src={post.image}
                alt={post.imageAlt}
                fill
                sizes="80px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
            <h3 className="font-sans text-sm font-bold leading-snug text-black hover:underline">
              <Link href={`/article/${post.slug}`}>{post.title}</Link>
            </h3>
          </article>
        ))}
      </div>
    </aside>
  );
}

/** What’s Happening block matching the requested reference layout:
 *  big vertical card on the left, a middle column with two horizontal
 *  highlights + a 4-column grid, and a thumbnail-list sidebar on the right. */
function WhatsHappeningSection({ posts }: { posts: Post[] }) {
  const featured = posts[0];
  const middleHighlights = posts.slice(1, 3);
  const middleGrid = posts.slice(3, 11);
  const sidebar = posts.slice(11, 19);

  if (!featured) return null;

  return (
    <section className="mt-12">
      <SectionHeader title="What's Happening" />

      <div className="grid gap-8 lg:grid-cols-[1fr_2fr_340px]">
        <BigVerticalCard post={featured} />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-6">
            {middleHighlights.map((post) => (
              <CompactHorizontalCard key={post.slug} post={post} />
            ))}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {middleGrid.map((post) => (
              <CompactNewsCard key={post.slug} post={post} />
            ))}
          </div>
        </div>

        <WhatsHappeningSidebar posts={sidebar} title="Most Read" />
      </div>
    </section>
  );
}

/** Consume posts sequentially so sections never reuse the same article,
 *  even when the total number of posts is smaller than the full layout. */
function take<T>(arr: T[], n: number): [T[], T[]] {
  return [arr.slice(0, n), arr.slice(n)];
}

export default async function Home() {
  const posts = await getAllPosts();

  const [topPosts, afterTop] = take(posts, 9);
  const latestNewsPosts = afterTop.slice(0, 18);
  const whatsHappeningPosts = afterTop.slice(18, 36);

  return (
    <>
      <JsonLd data={collectionPageLd("Latest News", "/", posts)} />
      <h1 className="sr-only">Latest news</h1>

      {/* HuffPost-style top section with right sidebar */}
      <TopSection posts={topPosts} />

      {/* Latest News grid */}
      <LatestNewsSection posts={latestNewsPosts} />

      <AdSlot id="ad-home-1" />

      {/* What’s Happening block */}
      <WhatsHappeningSection posts={whatsHappeningPosts} />
    </>
  );
}
