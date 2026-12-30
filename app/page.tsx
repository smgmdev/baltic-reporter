import Link from "next/link";
import { ArticleImage } from "@/components/ArticleImage";
import { AdSlot } from "@/components/AdSlot";
import { getAllPosts, getCategory } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { JsonLd } from "@/components/JsonLd";
import { LedeCarousel } from "@/components/LedeCarousel";
import { collectionPageLd } from "@/lib/jsonld";
import { TimeAgo } from "@/components/TimeAgo";

/** Pick the most common category among a group of posts; returns null if no
 *  clear category (e.g. empty list or all uncategorised). */
function dominantCategory(posts: Post[]): { slug: string; name: string } | null {
  if (posts.length === 0) return null;
  const counts = new Map<string, { slug: string; name: string; count: number }>();
  for (const post of posts) {
    const cat = getCategory(post.category);
    if (!cat) continue;
    const existing = counts.get(cat.slug);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(cat.slug, { slug: cat.slug, name: cat.name, count: 1 });
    }
  }
  let best: { slug: string; name: string; count: number } | null = null;
  for (const entry of counts.values()) {
    if (!best || entry.count > best.count) best = entry;
  }
  return best ? { slug: best.slug, name: best.name } : null;
}

// Revalidate the homepage every minute so Publish Portal articles surface fast.
export const revalidate = 60;

/**
 * Full-bleed editorial hero: black background, white serif headline and
 * dek on the left, large feature image on the right — matching the
 * provided New Yorker-style hero reference.
 */
function HeroStory({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  const category = getCategory(post.category);
  return (
    <article className="relative grid min-h-[60vh] lg:grid-cols-2">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      {/* Text column */}
      <div className="relative z-10 flex flex-col justify-center bg-black px-6 py-12 text-white lg:px-16 lg:py-16">
        {category && (
          <Link
            href={`/category/${category.slug}`}
            className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-white/70 hover:text-white"
          >
            {category.name}
          </Link>
        )}
        <h2 className="mt-4 font-serif text-3xl font-normal uppercase leading-[1.05] tracking-wide sm:text-4xl lg:text-[2.85rem]">
          <Link href={href} className="hover:text-white/80">
            {post.title}
          </Link>
        </h2>
        <p className="mt-5 font-serif text-base leading-relaxed text-white/80 sm:text-lg">
          {post.excerpt}{" "}
          <span className="text-white/60">
            By{" "}
            <Link
              href={`/author/${post.author.slug}`}
              className="font-semibold text-white hover:underline"
            >
              {post.author.name}
            </Link>
            {" "}· <TimeAgo iso={post.publishedAt} />
          </span>
        </p>
      </div>

      {/* Image column */}
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 block min-h-[40vh] bg-gray-900 lg:min-h-full"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </Link>
    </article>
  );
}

const STRETCH =
  "relative after:absolute after:inset-0 after:content-['']";

/** Card for the "Today's Mix" grid: image, headline, dek, byline. */
function MixCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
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
        className="relative z-10 block aspect-[16/10] w-full bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 25vw"
          className="object-cover"
        />
      </Link>
      <h3 className="relative z-10 mt-4 font-serif text-xl font-normal leading-snug">
        <Link
          href={href}
          className={`${STRETCH} group-hover:text-[var(--color-accent)]`}
        >
          {post.title}
        </Link>
      </h3>
      <p className="relative z-10 mt-2 font-serif text-sm leading-relaxed text-gray-600">
        {post.excerpt}
      </p>
      <p className="relative z-10 mt-3 font-sans text-xs font-semibold text-[var(--color-ink)]">
        By{" "}
        <Link
          href={`/author/${post.author.slug}`}
          className="hover:underline"
        >
          {post.author.name}
        </Link>
      </p>
    </article>
  );
}

/**
 * "The Lede" feature block: white background, centered serif text on the
 * left, large image on the right — matching the provided reference.
 */
function LedeStory({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  const category = getCategory(post.category);
  return (
    <article className="relative grid min-h-[55vh] lg:grid-cols-2">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      {/* Text column */}
      <div className="relative z-10 flex flex-col items-center justify-center bg-white px-6 py-12 text-center lg:px-16 lg:py-16">
        <span className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
          {category ? category.name : "The Lede"}
        </span>
        <h2 className="mt-4 max-w-lg font-serif text-3xl font-normal uppercase leading-[1.05] tracking-wide sm:text-4xl lg:text-[2.5rem]">
          <Link href={href} className="hover:text-[var(--color-accent)]">
            {post.title}
          </Link>
        </h2>
        <p className="mt-5 max-w-md font-serif text-base leading-relaxed text-gray-700 sm:text-lg">
          {post.excerpt}
        </p>
        <p className="mt-4 font-sans text-sm font-semibold text-[var(--color-ink)]">
          By{" "}
          <Link
            href={`/author/${post.author.slug}`}
            className="hover:underline"
          >
            {post.author.name}
          </Link>
        </p>
      </div>

      {/* Image column */}
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 block min-h-[40vh] bg-gray-100 lg:min-h-full"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </Link>
    </article>
  );
}

/**
 * "Profiles" feature block: black background, centered white serif text on
 * the left, large image on the right — matching the provided reference.
 */
function ProfileFeature({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  const category = getCategory(post.category);
  return (
    <article className="relative grid min-h-[55vh] lg:grid-cols-2">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      {/* Text column */}
      <div className="relative z-10 flex flex-col items-center justify-center bg-black px-6 py-12 text-center text-white lg:px-16 lg:py-16">
        {category && (
          <span className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">
            {category.name}
          </span>
        )}
        <h2 className="mt-4 max-w-lg font-serif text-3xl font-normal uppercase leading-[1.05] tracking-wide sm:text-4xl lg:text-[2.5rem]">
          <Link href={href} className="hover:text-white/80">
            {post.title}
          </Link>
        </h2>
        <p className="mt-5 max-w-md font-serif text-base leading-relaxed text-white/80 sm:text-lg">
          {post.excerpt}
        </p>
        <p className="mt-4 font-sans text-sm font-semibold text-white">
          By{" "}
          <Link
            href={`/author/${post.author.slug}`}
            className="hover:underline"
          >
            {post.author.name}
          </Link>
        </p>
      </div>

      {/* Image column */}
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 block min-h-[40vh] bg-gray-900 lg:min-h-full"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </Link>
    </article>
  );
}

/**
 * Full-bleed dark feature: a background image covers the section, text sits
 * on the left over a dark gradient — matching the provided reference.
 */
function DarkFeature({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  const category = getCategory(post.category);
  return (
    <article className="relative min-h-[60vh]">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      {/* Background image */}
      <Link
        href={href}
        aria-label={post.title}
        className="absolute inset-0 z-0 bg-gray-900"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </Link>

      {/* Dark gradient overlay for readability */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />

      {/* Text */}
      <div className="relative z-10 flex min-h-[60vh] flex-col items-center justify-center px-6 py-12 text-center text-white lg:items-start lg:px-16 lg:text-left">
        {category && (
          <span className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">
            {category.name}
          </span>
        )}
        <h2 className="mt-4 max-w-lg font-serif text-3xl font-normal uppercase leading-[1.05] tracking-wide sm:text-4xl lg:text-[2.75rem]">
          <Link href={href} className="hover:text-white/80">
            {post.title}
          </Link>
        </h2>
        <p className="mt-5 max-w-md font-serif text-base leading-relaxed text-white/80 sm:text-lg">
          {post.excerpt}
        </p>
        <p className="mt-4 font-sans text-sm font-semibold text-white">
          By{" "}
          <Link
            href={`/author/${post.author.slug}`}
            className="hover:underline"
          >
            {post.author.name}
          </Link>
        </p>
      </div>
    </article>
  );
}

export default async function Home() {
  const posts = await getAllPosts();

  const hero = posts[0];
  const todaysMix = posts.slice(1, 5);
  const lede = posts[5];
  const ledeCarousel = posts.slice(6, 11);
  const profile = posts[11];
  const puzzles = posts.slice(12, 17);
  const darkFeature = posts[17];
  const shoutsMurmurs = posts.slice(18, 23);

  const ledeCategory = lede ? getCategory(lede.category) : null;
  const puzzlesCategory = dominantCategory(puzzles);
  const shoutsCategory = dominantCategory(shoutsMurmurs);

  return (
    <>
      <JsonLd data={collectionPageLd("Latest News", "/", posts)} />
      <h1 className="sr-only">Latest news</h1>

      {/* Full-bleed hero — negative top margin cancels main padding so it
          sits flush under the sticky black header. */}
      {hero && (
        <section className="relative -mt-6 w-screen -translate-x-1/2 left-1/2 bg-black">
          <HeroStory post={hero} />
        </section>
      )}

      {/* Today's Mix */}
      <section className="mt-12">
        <h2 className="mb-8 text-center font-serif text-2xl font-normal uppercase tracking-wide sm:text-3xl">
          Today&rsquo;s Mix
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {todaysMix.map((post) => (
            <MixCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <AdSlot id="ad-home-1" />

      {/* The Lede */}
      {lede && (
        <section className="relative mt-12 w-screen -translate-x-1/2 left-1/2 bg-white">
          <LedeStory post={lede} />
        </section>
      )}

      {/* The Lede carousel */}
      <section className="mt-12">
        <h2 className="text-center font-serif text-2xl font-normal uppercase tracking-wide sm:text-3xl">
          The Lede
        </h2>
        <p className="mt-2 text-center font-serif text-base italic text-gray-600">
          {ledeCategory ? `Spotlight on ${ledeCategory.name}` : "A daily column on what you need to know."}
        </p>
        <div className="mt-8">
          <LedeCarousel posts={ledeCarousel} />
        </div>
      </section>

      {/* Profiles feature */}
      {profile && (
        <section className="relative mt-12 w-screen -translate-x-1/2 left-1/2 bg-black">
          <ProfileFeature post={profile} />
        </section>
      )}

      {/* Puzzles carousel */}
      <section className="mt-12">
        <h2 className="text-center font-serif text-2xl font-normal uppercase tracking-wide sm:text-3xl">
          {puzzlesCategory ? puzzlesCategory.name : "Baltic Mix"}
        </h2>
        <p className="mt-2 text-center font-serif text-base italic text-gray-600">
          {puzzlesCategory ? `More from ${puzzlesCategory.name}` : "Stories from across the Baltic region."}
        </p>
        <div className="mt-8">
          <LedeCarousel posts={puzzles} />
        </div>
      </section>

      {/* Dark full-bleed feature */}
      {darkFeature && (
        <section className="relative mt-12 w-screen -translate-x-1/2 left-1/2 bg-black">
          <DarkFeature post={darkFeature} />
        </section>
      )}

      <AdSlot id="ad-home-2" />

      {/* Shouts & Murmurs carousel */}
      <section className="mt-12">
        <h2 className="text-center font-serif text-2xl font-normal uppercase tracking-wide sm:text-3xl">
          {shoutsCategory ? shoutsCategory.name : "Baltic Voices"}
        </h2>
        <p className="mt-2 text-center font-serif text-base italic text-gray-600">
          {shoutsCategory ? `More from ${shoutsCategory.name}` : "Opinion, commentary, and voices from the Baltic region."}
        </p>
        <div className="mt-8">
          <LedeCarousel posts={shoutsMurmurs} />
        </div>
      </section>
    </>
  );
}
