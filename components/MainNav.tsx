"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Section nav. The link matching the current route is bold white; articles
 * highlight their parent category. Client component so it can read the path.
 */
export function MainNav({
  categories,
  variant = "light",
}: {
  categories: { slug: string; name: string }[];
  variant?: "dark" | "light";
}) {
  const pathname = usePathname();

  // "Latest" is active only on the homepage. A category is active on its own
  // page and on any article filed under it (handled via the activeCategory).
  const isLatest = pathname === "/";
  const activeCategory = (() => {
    const m = pathname.match(/^\/category\/([^/]+)/);
    return m?.[1] ?? null;
  })();

  const cls = (active: boolean) =>
    active
      ? variant === "dark"
        ? "font-bold text-white"
        : "font-bold text-[var(--color-ink)]"
      : variant === "dark"
        ? "font-normal text-gray-300 hover:text-white"
        : "font-normal text-gray-600 hover:text-[var(--color-ink)]";

  return (
    <ul className="flex items-center gap-6 overflow-x-auto py-3 font-sans text-[15px] no-scrollbar">
      <li className="shrink-0">
        <Link href="/" className={cls(isLatest)} aria-current={isLatest ? "page" : undefined}>
          Latest
        </Link>
      </li>
      {categories.map((c) => {
        const active = activeCategory === c.slug;
        return (
          <li key={c.slug} className="shrink-0">
            <Link
              href={`/category/${c.slug}`}
              className={cls(active)}
              aria-current={active ? "page" : undefined}
            >
              {c.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
