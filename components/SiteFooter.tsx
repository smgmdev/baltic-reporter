import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { CATEGORIES } from "@/lib/posts";
import { ShareToggle } from "@/components/ShareToggle";
import { FooterAdBanner } from "@/components/FooterAdBanner";

/**
 * HuffPost-style footer: full-width ad banner above a dark teal footer
 * with a large wordmark and multi-column link sections.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  const news = CATEGORIES.filter((c) =>
    ["politics", "economy", "business", "society", "culture"].includes(c.slug),
  );
  const regions = CATEGORIES.filter((c) =>
    ["estonia", "latvia", "lithuania", "russia-neighbours", "eu-nato"].includes(c.slug),
  );
  const topics = CATEGORIES.filter((c) =>
    ["energy", "tech", "defence", "migration", "environment", "health"].includes(c.slug),
  );

  return (
    <>
      <FooterAdBanner />

      <footer className="bg-[#1e4d43] font-sans text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          {/* Share toggle */}
          <div className="mb-8">
            <ShareToggle variant="light" />
          </div>

          {/* Main link columns */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
            {/* Logo column */}
            <div className="lg:col-span-1">
              <Link
                href="/"
                className="inline-block font-sans text-2xl font-extrabold uppercase italic tracking-tight"
              >
                {siteConfig.name}
              </Link>
              <p className="mt-4 text-sm text-white/70">
                Baltic news, analysis, and perspectives.
              </p>
            </div>

            {/* News */}
            <nav aria-label="News sections">
              <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
                News
              </p>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                <li>
                  <Link href="/" className="hover:text-white hover:underline">
                    Latest
                  </Link>
                </li>
                {news.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/category/${c.slug}`}
                      className="hover:text-white hover:underline"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Regions */}
            <nav aria-label="Regions">
              <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
                Regions
              </p>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                {regions.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/category/${c.slug}`}
                      className="hover:text-white hover:underline"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Topics */}
            <nav aria-label="Topics">
              <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
                Topics
              </p>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                {topics.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/category/${c.slug}`}
                      className="hover:text-white hover:underline"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* About */}
            <nav aria-label="About">
              <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
                About
              </p>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                <li>
                  <Link href="/about" className="hover:text-white hover:underline">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/advertise" className="hover:text-white hover:underline">
                    Advertise
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="hover:text-white hover:underline">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/submit-a-tip" className="hover:text-white hover:underline">
                    Submit a Tip
                  </Link>
                </li>
                <li>
                  <Link href="/feed.xml" className="hover:text-white hover:underline">
                    RSS
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Legal */}
            <nav aria-label="Legal">
              <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
                Legal
              </p>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                <li>
                  <Link href="/privacy-policy" className="hover:text-white hover:underline">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms-of-service" className="hover:text-white hover:underline">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/do-not-sell" className="hover:text-white hover:underline">
                    Do Not Sell or Share My Personal Information
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="hover:text-white hover:underline">
                    Help
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 border-t border-white/15 pt-8 text-sm text-white/60">
            <p>
              Part of the Baltic Reporter Network. © {year} {siteConfig.publisher.name}. All
              rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
