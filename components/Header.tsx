"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/site";
import { CATEGORIES } from "@/lib/posts";
import { InlineSearch } from "@/components/InlineSearch";
import { MainNav } from "@/components/MainNav";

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
      <circle
        cx="8.5"
        cy="8.5"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M13 13L17 17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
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
      <path
        d="M5 5L15 15M15 5L5 15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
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
      <path
        d="M2 5H18M2 10H18M2 15H18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Scroll-aware masthead.
 *
 * At the top of the page the header is black with a white wordmark
 * (matching the provided New Yorker-style header image). Once the user
 * scrolls past the hero, the header locks to the top and switches to a
 * clean white background with dark text.
 *
 * The section nav is hidden by default and is revealed only when the user
 * scrolls back up; it hides again while scrolling down. On mobile, the
 * horizontal nav becomes a slide-in burger menu from the left.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [navVisible, setNavVisible] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    const THRESHOLD = 10;

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 80);

      const delta = currentScrollY - lastScrollY;
      if (currentScrollY <= 0) {
        setNavVisible(false);
      } else if (delta < -THRESHOLD) {
        // Scrolled up enough — reveal the nav.
        setNavVisible(true);
      } else if (delta > THRESHOLD) {
        // Scrolled down enough — hide the nav.
        setNavVisible(false);
      }

      lastScrollY = currentScrollY;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isDark = !scrolled;

  const toggleSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen((open) => !open);
  };

  const toggleMobileMenu = () => {
    setSearchOpen(false);
    setMobileMenuOpen((open) => !open);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        isDark
          ? "bg-black text-white"
          : "border-b border-[var(--color-hair)] bg-white text-[var(--color-ink)] shadow-sm"
      }`}
    >
      {/* Masthead — centred wordmark, mobile burger on the left, search on the right. */}
      <div className="mx-auto grid max-w-7xl grid-cols-[2.5rem_1fr_2.5rem] items-center px-4 py-4">
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={toggleMobileMenu}
          className={`flex items-center justify-self-center md:hidden ${
            isDark
              ? "text-white hover:text-gray-300"
              : "text-[var(--color-ink)] hover:text-gray-600"
          }`}
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link
          href="/"
          className="col-start-2 text-center font-serif text-3xl font-medium tracking-tight sm:text-4xl"
        >
          {siteConfig.name}
        </Link>

        <button
          type="button"
          aria-label={searchOpen ? "Close search" : "Search"}
          onClick={toggleSearch}
          className={`flex items-center justify-self-center ${
            isDark
              ? "text-white hover:text-gray-300"
              : "text-[var(--color-ink)] hover:text-gray-600"
          }`}
        >
          {searchOpen ? <CloseIcon /> : <SearchIcon />}
        </button>
      </div>

      {/* Desktop section nav — hidden while scrolling down, revealed on scroll up. */}
      <div
        className={`hidden overflow-hidden border-t transition-all duration-300 md:block ${
          isDark
            ? navVisible
              ? "border-white/15"
              : "border-transparent"
            : navVisible
              ? "border-[var(--color-hair)]"
              : "border-transparent"
        } ${navVisible ? "max-h-24 opacity-100" : "max-h-0 opacity-0"}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4">
          <MainNav categories={CATEGORIES} variant={isDark ? "dark" : "light"} />
        </div>
      </div>

      {/* Mobile menu backdrop. */}
      <div
        aria-hidden="true"
        onClick={() => setMobileMenuOpen(false)}
        className={`fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 md:hidden ${
          mobileMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile menu drawer — slides in from the left. */}
      <nav
        aria-label="Mobile sections"
        className={`fixed bottom-0 left-0 top-0 z-50 w-72 max-w-[80vw] transform overflow-y-auto bg-black px-6 py-8 text-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          href="/"
          className="block border-b border-white/15 py-4 text-lg text-gray-300 hover:text-white"
          onClick={() => setMobileMenuOpen(false)}
        >
          Latest
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="block border-b border-white/15 py-4 text-lg text-gray-300 hover:text-white"
            onClick={() => setMobileMenuOpen(false)}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      {/* Inline search bar — opens under the section nav (or directly under
          the masthead when the nav is hidden). */}
      {searchOpen && <InlineSearch onClose={() => setSearchOpen(false)} />}
    </header>
  );
}
