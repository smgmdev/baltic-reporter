"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/site";
import { CATEGORIES } from "@/lib/posts";
import { InlineSearch } from "@/components/InlineSearch";
import { MainNav } from "@/components/MainNav";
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

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      className={className}
    >
      <path
        d="M10 2a5 5 0 00-5 5v3H3.5v1.5h13V10H15V7a5 5 0 00-5-5z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8 15a2 2 0 004 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * HuffPost-style masthead:
 *  - full-width ad banner above the header
 *  - dark teal utility bar with menu, alerts, search and CTAs
 *  - large centred wordmark
 *  - category nav
 *  - latest headline ticker
 */
export function Header({ latestPost }: { latestPost?: { title: string; slug: string } }) {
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
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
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
                aria-label="Alerts"
                className="hidden items-center text-white/90 hover:text-white md:flex"
              >
                <BellIcon />
              </button>

              <button
                type="button"
                aria-label={searchOpen ? "Close search" : "Search"}
                onClick={toggleSearch}
                className="flex items-center text-white/90 hover:text-white"
              >
                {searchOpen ? <CloseIcon /> : <SearchIcon />}
              </button>

              <span className="hidden rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white md:inline-block">
                Baltic News, Daily
              </span>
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
        <div className="py-5 text-center md:py-7">
          <Link
            href="/"
            className="font-sans text-4xl font-extrabold uppercase italic tracking-tight md:text-6xl"
          >
            {siteConfig.name}
          </Link>
        </div>

        {/* Category nav */}
        <div className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4">
            <MainNav categories={CATEGORIES} variant="dark" />
          </div>
        </div>

        {/* Latest headline ticker */}
        {latestPost && (
          <div className="bg-white text-[#1e4d43]">
            <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
              <span className="shrink-0 text-xs font-extrabold uppercase tracking-wide text-[#c41e3a]">
                Latest
              </span>
              <Link
                href={`/article/${latestPost.slug}`}
                className="truncate text-sm font-bold hover:underline md:text-base"
              >
                {latestPost.title}
              </Link>
            </div>
          </div>
        )}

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
          className={`fixed bottom-0 left-0 top-0 z-50 w-80 max-w-[85vw] transform overflow-y-auto bg-[#1e4d43] px-6 py-8 text-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Link
            href="/"
            className="block border-b border-white/15 py-4 text-lg font-bold text-white"
            onClick={() => setMobileMenuOpen(false)}
          >
            Latest
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="block border-b border-white/15 py-4 text-lg text-white/90 hover:text-white"
              onClick={() => setMobileMenuOpen(false)}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        {/* Inline search */}
        {searchOpen && <InlineSearch onClose={() => setSearchOpen(false)} />}
      </header>
    </>
  );
}
