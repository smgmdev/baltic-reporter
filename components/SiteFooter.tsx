import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { CATEGORIES } from "@/lib/posts";
import { SocialLinks } from "@/components/SocialLinks";

/**
 * New Yorker-style footer: centered wordmark, hairline dividers,
 * multi-column link sections, legal links, and copyright.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 bg-[#0f0f0f] font-sans text-white">
      <div className="mx-auto max-w-7xl px-4 py-12">
        {/* Centered wordmark */}
        <div className="flex justify-center border-b border-white/10 pb-8">
          <Link
            href="/"
            className="font-serif text-3xl font-normal tracking-tight sm:text-4xl"
          >
            {siteConfig.name}
          </Link>
        </div>

        {/* Main link columns */}
        <div className="grid gap-8 border-b border-white/10 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <nav aria-label="Sections" className="sm:col-span-2 lg:col-span-2">
            <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
              Sections
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[15px] text-gray-400">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Latest
                </Link>
              </li>
              {CATEGORIES.map((c) => (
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

          <nav aria-label="More">
            <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
              More
            </p>
            <ul className="space-y-2.5 text-[15px] text-gray-400">
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  About
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="hover:text-white hover:underline">
                  Advertise
                </Link>
              </li>
              <li>
                <Link href="/submit-a-tip" className="hover:text-white hover:underline">
                  Submit a Tip
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-white hover:underline">
                  Help
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Subscribe">
            <p className="mb-4 text-[13px] font-bold uppercase tracking-wider text-white">
              Subscribe
            </p>
            <ul className="space-y-2.5 text-[15px] text-gray-400">
              <li>
                <Link href="/newsletters" className="hover:text-white hover:underline">
                  Newsletters
                </Link>
              </li>
              <li>
                <Link href="/feed.xml" className="hover:text-white hover:underline">
                  RSS Feed
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Legal links */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-b border-white/10 py-6 text-[14px] text-gray-400">
          <Link href="/privacy-policy" className="hover:text-white hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms-of-service" className="hover:text-white hover:underline">
            Terms of Service
          </Link>
          <Link href="/do-not-sell" className="hover:text-white hover:underline">
            Your California Privacy Rights
          </Link>
        </div>

        {/* Social links */}
        <div className="flex justify-center border-b border-white/10 py-8">
          <SocialLinks />
        </div>

        {/* Copyright */}
        <div className="pt-8 text-center text-xs text-gray-500">
          <p>
            © {year} {siteConfig.publisher.name}. All Rights Reserved.
          </p>
          <p className="mt-2">
            {siteConfig.name} may earn a commission for linking to retailers or
            from products purchased through this site.
          </p>
        </div>
      </div>
    </footer>
  );
}
