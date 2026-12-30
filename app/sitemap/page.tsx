import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, getAllPosts } from "@/lib/posts";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Sitemap",
  description: `Browse all sections, articles, and pages on ${siteConfig.name}.`,
  alternates: { canonical: "/sitemap" },
};

const PAGES = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Advertise", href: "/advertise" },
  { label: "Newsletters", href: "/newsletters" },
  { label: "Submit a Tip", href: "/submit-a-tip" },
  { label: "Help & Support", href: "/help" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Do Not Sell or Share My Personal Information", href: "/do-not-sell" },
];

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <div className="mb-4 border-t border-[var(--color-hair)] pt-2">
        <h2 className="text-sm font-extrabold uppercase tracking-wide">
          {title}
        </h2>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">{children}</ul>
    </section>
  );
}

export default async function SitemapPage() {
  const posts = await getAllPosts();
  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="headline text-4xl">Sitemap</h1>
        <p className="mt-2 text-gray-600">
          Everything published on {siteConfig.name}. Looking for the machine
          version? See the{" "}
          <a href="/sitemap.xml" className="text-[var(--color-accent)] underline">
            XML sitemap
          </a>
          .
        </p>
      </header>

      <Group title="Sections">
        {CATEGORIES.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/category/${c.slug}`}
              className="text-gray-800 hover:text-[var(--color-accent)]"
            >
              {c.name}
            </Link>
          </li>
        ))}
      </Group>

      <Group title="Articles">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/article/${p.slug}`}
              className="text-gray-800 hover:text-[var(--color-accent)]"
            >
              {p.title}
            </Link>
          </li>
        ))}
      </Group>

      <Group title="Pages">
        {PAGES.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className="text-gray-800 hover:text-[var(--color-accent)]"
            >
              {p.label}
            </Link>
          </li>
        ))}
      </Group>
    </div>
  );
}
