"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArticleImage } from "@/components/ArticleImage";
import type { Post } from "@/lib/posts";

const STRETCH =
  "relative after:absolute after:inset-0 after:content-['']";

function LedeCarouselCard({ post }: { post: Post }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group relative w-[280px] shrink-0 sm:w-[320px]">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />
      <Link
        href={href}
        aria-label={post.title}
        className="relative z-10 block aspect-[4/3] w-full bg-gray-100"
      >
        <ArticleImage
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="320px"
          className="object-cover"
        />
      </Link>
      <h3 className="relative z-10 mt-4 font-serif text-lg font-normal leading-snug">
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

export function LedeCarousel({ posts }: { posts: Post[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Number of dots equals number of items (each card is one "page" on mobile).
  // On wider screens multiple cards are visible, but dots still map to card
  // positions for simplicity.
  const count = posts.length;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || count === 0) return;

    const onScroll = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) {
        setActiveIndex(0);
        return;
      }
      const progress = el.scrollLeft / maxScroll;
      const index = Math.round(progress * (count - 1));
      setActiveIndex(index);
    };

    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [count]);

  const scrollTo = (index: number) => {
    const el = scrollRef.current;
    if (!el || count === 0) return;
    const cardWidth = el.firstElementChild?.clientWidth ?? 320;
    const gap = 24;
    el.scrollTo({
      left: index * (cardWidth + gap),
      behavior: "smooth",
    });
  };

  if (count === 0) return null;

  return (
    <div>
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-6 overflow-x-auto pb-4"
      >
        {posts.map((post) => (
          <LedeCarouselCard key={post.slug} post={post} />
        ))}
      </div>

      {/* Pagination dots */}
      <div className="mt-4 flex justify-center gap-2">
        {posts.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => scrollTo(i)}
            className={`h-2.5 w-2.5 rounded-full transition-colors ${
              i === activeIndex
                ? "bg-[var(--color-ink)]"
                : "bg-gray-300 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
