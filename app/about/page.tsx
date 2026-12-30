import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { siteConfig } from "@/lib/site";
import { CATEGORIES } from "@/lib/posts";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${siteConfig.name}, an independent Baltic news publication covering politics, economy, immigration, daily life, and world affairs from a Baltic perspective.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const sections = CATEGORIES.filter((c) => c.slug !== "various");

  return (
    <StaticPage title="About Us">
      <p>
        {siteConfig.name} is an independent digital publication focused on
        the Baltic region. We report on the politics, policies, economy, and daily life
        that shape the country, alongside the international stories that affect it.
      </p>
      <p>
        Our readers live and work in the Baltic region, or follow it from abroad. We aim
        to give them reporting that is clear, accurate, and free of hype — whether
        the topic is a new law, a shift in the job market, a public-health update,
        or a cultural tradition.
      </p>

      <h2>What We Cover</h2>
      <p>
        Our newsroom is organised around the topics that matter most to people in
        the Baltic region:
      </p>
      <ul>
        {sections.map((c) => (
          <li key={c.slug}>
            <Link href={`/category/${c.slug}`}>{c.name}</Link> — {c.description}
          </li>
        ))}
      </ul>

      <h2>Our Newsroom</h2>
      <p>
        We are a team of reporters, editors, and analysts committed to independent
        journalism. Every story is researched, edited, and fact-checked before
        publication. We pair timely reporting with the context that helps readers
        understand not just what happened, but why it matters.
      </p>

      <h2>Editorial Standards</h2>
      <p>
        We separate news from opinion, disclose conflicts of interest, and correct
        errors openly and promptly. Our reporting is never influenced by advertisers
        or commercial partners. Any sponsored or partner content is clearly
        labelled.
      </p>

      <h2>How We Are Funded</h2>
      <p>
        {siteConfig.name} is supported by advertising, newsletters, and reader
        engagement. If you would like to reach our audience, explore our{" "}
        <Link href="/advertise">advertising and partnership options</Link>.
      </p>

      <h2>Get in Touch</h2>
      <p>
        Have a question, story idea, or correction? Visit our{" "}
        <Link href="/help">Help &amp; Support</Link> page, or{" "}
        <Link href="/submit-a-tip">submit a tip</Link> securely and confidentially.
      </p>
    </StaticPage>
  );
}
