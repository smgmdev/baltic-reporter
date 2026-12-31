"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/site";
import { getCategory } from "@/lib/posts";
import { InlineSearch } from "@/components/InlineSearch";
import { HeaderAdBanner } from "@/components/HeaderAdBanner";

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      className={className}
    >
      <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13 13L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      className={className}
    >
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      className={className}
    >
      <path d="M2 5H18M2 10H18M2 15H18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function PrevIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function NextIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function LiveUpdatesTicker({ posts }: { posts: { title: string; slug: string }[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || posts.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % posts.length);
    }, 5000);
    return () => clearInterval(id);
  }, [paused, posts.length]);

  const goNext = () => setIndex((i) => (i + 1) % posts.length);
  const goPrev = () => setIndex((i) => (i - 1 + posts.length) % posts.length);

  return (
    <div className="bg-white text-[#1e4d43]">
      <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#c41e3a]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c41e3a] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c41e3a]" />
            </span>
            The Latest
          </span>

          <div className="relative h-5 flex-1 overflow-hidden">
            <div
              className="flex h-full transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${index * 100}%)` }}
            >
              {posts.map((post) => (
                <div key={post.slug} className="h-full w-full shrink-0">
                  <Link
                    href={`/article/${post.slug}`}
                    className="block truncate text-sm font-bold hover:underline md:text-base"
                    title={post.title}
                  >
                    {post.title}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous update"
            className="flex h-8 w-8 items-center justify-center border border-[#1e4d43]/30 text-[#1e4d43] transition-colors hover:bg-[#1e4d43] hover:text-white"
          >
            <PrevIcon />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play updates" : "Pause updates"}
            className="flex h-8 w-8 items-center justify-center border border-[#1e4d43]/30 text-[#1e4d43] transition-colors hover:bg-[#1e4d43] hover:text-white"
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next update"
            className="flex h-8 w-8 items-center justify-center border border-[#1e4d43]/30 text-[#1e4d43] transition-colors hover:bg-[#1e4d43] hover:text-white"
          >
            <NextIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

const NAV_GROUPS = [
  {
    label: "News",
    items: ["politics", "economy", "business", "society", "culture"],
  },
  {
    label: "Countries",
    items: ["estonia", "latvia", "lithuania", "russia-neighbours"],
  },
  {
    label: "World",
    items: ["eu-nato", "defence", "migration", "energy", "environment", "health"],
  },
  {
    label: "Life",
    items: ["tech", "education", "travel", "various"],
  },
];

function DesktopNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);

  const isLatest = pathname === "/";
  const activeCategory = (() => {
    const m = pathname.match(/^\/category\/([^/]+)/);
    return m?.[1] ?? null;
  })();

  const linkBase =
    "block px-3 py-2 text-[15px] font-sans transition-colors";
  const latestClasses = `${linkBase} ${
    isLatest
      ? "font-bold text-white"
      : "font-normal text-gray-300 hover:text-white"
  }`;

  return (
    <nav
      className="hidden md:block"
      onMouseLeave={() => setOpen(null)}
    >
      <ul className="flex items-center">
        <li>
          <Link href="/" className={latestClasses} aria-current={isLatest ? "page" : undefined}>
            Latest
          </Link>
        </li>
        {NAV_GROUPS.map((group) => {
          const groupActive = activeCategory
            ? group.items.includes(activeCategory)
            : false;
          const labelClasses = `${linkBase} ${
            groupActive
              ? "font-bold text-white"
              : "font-normal text-gray-300 hover:text-white"
          }`;
          return (
            <li
              key={group.label}
              className="relative"
              onMouseEnter={() => setOpen(group.label)}
            >
              <button
                type="button"
                className={`${labelClasses} inline-flex items-center gap-1`}
                aria-expanded={open === group.label}
              >
                {group.label}
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    open === group.label ? "rotate-180" : ""
                  }`}
                >
                  <path
                    d="M1.5 3.5L5 7L8.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {open === group.label && (
                <div className="absolute left-0 top-full z-50 min-w-[220px] border-t border-white/10 bg-[#1e4d43] py-2 shadow-xl">
                  {group.items.map((slug) => {
                    const category = getCategory(slug);
                    if (!category) return null;
                    const active = activeCategory === slug;
                    return (
                      <Link
                        key={slug}
                        href={`/category/${slug}`}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          active
                            ? "font-bold text-white"
                            : "text-gray-300 hover:bg-white/10 hover:text-white"
                        }`}
                        aria-current={active ? "page" : undefined}
                      >
                        {category.name}
                      </Link>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * HuffPost-style masthead:
 *  - full-width ad banner above the header
 *  - dark teal utility bar with menu, alerts, search and CTAs
 *  - large centred wordmark
 *  - category nav
 *  - live updates ticker
 */
export function Header({ latestPosts }: { latestPosts: { title: string; slug: string }[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen((open) => !open);
  };

  const toggleMobileMenu = () => {
    setSearchOpen(false);
    setMobileMenuOpen((open) => !open);
  };

  return (
    <>
      <HeaderAdBanner />

      <header
        className={`sticky top-0 z-40 bg-[#1e4d43] text-white transition-shadow duration-300 ${
          scrolled ? "shadow-lg" : ""
        }`}
      >
        {/* Utility bar */}
        <div className="border-b border-white/10">
          <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-3 md:gap-4">
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                onClick={toggleMobileMenu}
                className="flex items-center text-white/90 hover:text-white md:hidden"
              >
                {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>

              <button
                type="button"
                aria-label={searchOpen ? "Close search" : "Search"}
                onClick={toggleSearch}
                className="flex items-center text-white/90 hover:text-white"
              >
                {searchOpen ? <CloseIcon /> : <SearchIcon />}
              </button>
            </div>

            {/* Compact wordmark appears when the masthead is collapsed */}
            <div
              className={`absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 md:block ${
                scrolled ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <Link
                href="/"
                className="font-sans text-xl font-extrabold uppercase italic tracking-tight"
              >
                {siteConfig.name}
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/newsletters"
                className="text-sm font-bold text-white/90 hover:text-white"
              >
                Subscribe
              </Link>
              <Link
                href="/advertise"
                className="rounded-full bg-[#e85d75] px-4 py-1.5 text-sm font-bold text-white hover:bg-[#d64c64]"
              >
                Support Us
              </Link>
            </div>
          </div>
        </div>

        {/* Logo bar */}
        <div
          className={`overflow-hidden text-center transition-all duration-300 ease-in-out ${
            scrolled
              ? "max-h-0 py-0 opacity-0"
              : "max-h-40 py-5 opacity-100 md:py-7"
          }`}
        >
          <Link
            href="/"
            className="font-sans text-4xl font-extrabold uppercase italic tracking-tight md:text-6xl"
          >
            {siteConfig.name}
          </Link>
        </div>

        {/* Category nav - hidden on mobile; use burger menu instead */}
        <div
          className={`hidden border-white/10 transition-all duration-300 ease-in-out md:block ${
            scrolled
              ? "max-h-0 border-t-0 opacity-0"
              : "max-h-32 border-t opacity-100"
          }`}
        >
          <div className="mx-auto max-w-7xl px-4">
            <DesktopNav />
          </div>
        </div>

        {/* Live updates ticker */}
        {latestPosts.length > 0 && <LiveUpdatesTicker posts={latestPosts} />}

        {/* Mobile menu backdrop */}
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className={`fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 md:hidden ${
            mobileMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        {/* Mobile menu drawer */}
        <nav
          aria-label="Mobile sections"
          className={`fixed inset-0 z-50 transform overflow-y-auto bg-[#1e4d43] px-6 py-8 text-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-6 flex items-center justify-between">
            <span className="font-sans text-lg font-extrabold uppercase italic tracking-tight">
              {siteConfig.name}
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center text-white/90 hover:text-white"
            >
              <CloseIcon className="h-6 w-6" />
            </button>
          </div>

          <Link
            href="/"
            className="block border-b border-white/15 py-5 text-2xl font-bold text-white"
            onClick={() => setMobileMenuOpen(false)}
          >
            Latest
          </Link>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="border-b border-white/15 py-5">
              <span className="mb-3 block text-xs font-extrabold uppercase tracking-wide text-white/50">
                {group.label}
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {group.items.map((slug) => {
                  const category = getCategory(slug);
                  if (!category) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/category/${slug}`}
                      className="text-lg text-white/90 hover:text-white"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {category.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Inline search */}
        {searchOpen && <InlineSearch onClose={() => setSearchOpen(false)} />}
      </header>
    </>
  );
}
