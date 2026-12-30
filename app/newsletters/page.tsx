import type { Metadata } from "next";
import { StaticPage } from "@/components/StaticPage";
import { NewsletterForm } from "@/components/NewsletterForm";
import { siteConfig, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Newsletters",
  description: `Subscribe to ${siteConfig.name} for Baltic news, analysis, and daily briefings delivered to your inbox.`,
  alternates: { canonical: "/newsletters" },
};

export default function NewslettersPage() {
  return (
    <StaticPage title="Newsletters">
      <p>
        Subscribe to {siteConfig.name} and get Baltic news, analysis, and daily
        briefings delivered straight to your inbox. From politics and the economy
        to immigration, public holidays, and daily life, our newsletters keep you
        up to date on what matters in the Baltic region.
      </p>
      <p>It&apos;s free, and you can unsubscribe at any time.</p>

      <h2>Subscribe</h2>
      <p>Enter your email to get our newsletters delivered to your inbox:</p>

      <NewsletterForm />

      <p>
        Prefer a feed reader? Follow our{" "}
        <a href={absoluteUrl("/feed.xml")}>RSS feed</a> instead.
      </p>
    </StaticPage>
  );
}
