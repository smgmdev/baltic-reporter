"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchDoc } from "@/lib/posts";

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

function score(doc: SearchDoc, q: string): number {
  const t = doc.title.toLowerCase();
  const hay = `${t} ${doc.excerpt.toLowerCase()} ${doc.categoryName.toLowerCase()} ${doc.tags.join(" ").toLowerCase()}`;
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

export function InlineSearch({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    fetch("/api/search")
      .then((r) => r.json())
      .then((data: SearchDoc[]) => setDocs(data))
      .catch(() => setDocs([]));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const results = useMemo(() => {
    if (!docs) return [];
    const q = query.trim().toLowerCase();
    if (!q) return docs.slice(0, 8);
    return docs
      .map((d) => ({ d, s: score(d, q) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 12)
      .map((x) => x.d);
  }, [docs, query]);

  useEffect(() => setActive(0), [query]);

  const go = useCallback(
    (slug: string) => {
      setQuery("");
      onClose();
      router.push(`/article/${slug}`);
    },
    [onClose, router],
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

  useEffect(() => {
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div className="animate-slide-down relative border-b border-[var(--color-hair)] bg-white px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-full border border-gray-300 px-4 py-2.5 focus-within:border-[var(--color-ink)]">
        <SearchIcon className="shrink-0 text-gray-500" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKey}
          type="text"
          placeholder='Try "SEO"'
          className="flex-1 bg-transparent font-sans text-base text-gray-600 outline-none placeholder:text-gray-400"
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-sm font-medium text-[var(--color-ink)] hover:text-gray-600"
        >
          Cancel
        </button>
      </div>

      {query.trim() && (
        <ul
          ref={listRef}
          className="absolute left-0 right-0 top-full z-50 mx-auto max-w-3xl divide-y divide-[var(--color-hair)] overflow-y-auto rounded-b-lg border border-t-0 border-[var(--color-hair)] bg-white shadow-lg"
        >
          {docs === null && (
            <li className="px-4 py-6 font-serif text-sm text-gray-400">
              Loading…
            </li>
          )}
          {docs !== null && results.length === 0 && (
            <li className="px-4 py-6 font-serif text-sm text-gray-500">
              No results for “{query}”.
            </li>
          )}
          {results.map((d, i) => (
            <li key={d.slug}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(d.slug)}
                className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left ${
                  i === active ? "bg-gray-50" : ""
                }`}
              >
                <span className="font-sans text-[11px] font-bold uppercase tracking-wide text-[var(--color-accent)]">
                  {d.categoryName}
                </span>
                <span className="font-serif font-semibold leading-snug text-gray-900">
                  {d.title}
                </span>
                <span className="font-serif line-clamp-1 text-sm text-gray-500">
                  {d.excerpt}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
