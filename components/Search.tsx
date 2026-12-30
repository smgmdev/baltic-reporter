"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchDoc } from "@/lib/posts";

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" className={className}>
      <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13 13L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Score a doc against the query. Returns -1 for no match (higher = better). */
function score(doc: SearchDoc, q: string): number {
  const t = doc.title.toLowerCase();
  const hay = `${t} ${doc.excerpt.toLowerCase()} ${doc.categoryName.toLowerCase()} ${doc.tags.join(" ").toLowerCase()}`;
  // Every whitespace-separated term must appear somewhere.
  const terms = q.split(/\s+/).filter(Boolean);
  if (!terms.every((term) => hay.includes(term))) return -1;
  let s = 0;
  if (t.startsWith(q)) s += 100;
  if (t.includes(q)) s += 50;
  terms.forEach((term) => {
    if (t.includes(term)) s += 10;
  });
  return s;
}

export function Search({ variant = "light" }: { variant?: "dark" | "light" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Fetch the index once, the first time the dialog opens.
  useEffect(() => {
    if (open && docs === null) {
      fetch("/api/search")
        .then((r) => r.json())
        .then((data: SearchDoc[]) => setDocs(data))
        .catch(() => setDocs([]));
    }
  }, [open, docs]);

  // ⌘K / Ctrl+K to toggle; Esc to close.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Focus the input and lock body scroll while open.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  const results = useMemo(() => {
    if (!docs) return [];
    const q = query.trim().toLowerCase();
    if (!q) return docs.slice(0, 8); // show latest when empty
    return docs
      .map((d) => ({ d, s: score(d, q) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 12)
      .map((x) => x.d);
  }, [docs, query]);

  // Keep the active index in range as results change.
  useEffect(() => setActive(0), [query]);

  const go = useCallback(
    (slug: string) => {
      setOpen(false);
      setQuery("");
      router.push(`/article/${slug}`);
    },
    [router],
  );

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active].slug);
    }
  }

  // Scroll the active item into view.
  useEffect(() => {
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        onClick={() => setOpen(true)}
        className={`flex items-center ${
          variant === "dark"
            ? "text-white hover:text-gray-300"
            : "text-[var(--color-ink)] hover:text-gray-600"
        }`}
      >
        <SearchIcon />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search articles"
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex h-full w-full flex-col bg-white shadow-2xl sm:mt-24 sm:h-auto sm:max-h-[70vh] sm:max-w-xl sm:rounded-lg"
          >
            <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 text-gray-900">
              <SearchIcon className="text-gray-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                type="text"
                placeholder="Search articles…"
                className="flex-1 bg-transparent text-base outline-none placeholder:text-gray-400"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                onClick={() => setOpen(false)}
                className="rounded border border-gray-300 px-1.5 py-0.5 text-[11px] text-gray-500 hover:bg-gray-100"
              >
                Esc
              </button>
            </div>

            <ul ref={listRef} className="flex-1 overflow-y-auto py-2">
              {docs === null && (
                <li className="px-4 py-6 text-sm text-gray-400">Loading…</li>
              )}
              {docs !== null && results.length === 0 && (
                <li className="px-4 py-6 text-sm text-gray-500">
                  No results for “{query}”.
                </li>
              )}
              {results.map((d, i) => (
                <li key={d.slug}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(d.slug)}
                    className={`flex w-full flex-col gap-0.5 px-4 py-2.5 text-left ${
                      i === active ? "bg-gray-100" : ""
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-accent)]">
                      {d.categoryName}
                    </span>
                    <span className="font-semibold leading-snug text-gray-900">
                      {d.title}
                    </span>
                    <span className="line-clamp-1 text-sm text-gray-500">
                      {d.excerpt}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="hidden items-center gap-4 border-t border-gray-200 px-4 py-2 text-[11px] text-gray-400 sm:flex">
              <span>↑↓ to navigate</span>
              <span>↵ to open</span>
              <span>esc to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
