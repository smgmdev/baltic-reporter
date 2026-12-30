import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { siteConfig } from "@/lib/site";

const UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: "Do Not Sell or Share My Personal Information",
  description: `Exercise your right to opt out of the sale or sharing of your personal information with ${siteConfig.name}.`,
  alternates: { canonical: "/do-not-sell" },
};

export default function DoNotSellPage() {
  return (
    <StaticPage
      title="Do Not Sell or Share My Personal Information"
      updated={UPDATED}
    >
      <p>
        Under certain privacy laws, including the California Consumer Privacy Act
        (CCPA/CPRA), you have the right to opt out of the “sale” or “sharing” of
        your personal information. {siteConfig.name} respects that right.
      </p>

      <h2>Your Choices</h2>
      <p>
        To opt out, submit a request using the contact details below and we will
        process it within the timeframe required by law. You can also limit
        tracking at any time through your own browser&apos;s privacy and cookie
        settings.
      </p>

      <h2>What This Means</h2>
      <p>
        Opting out limits the sharing of identifiers and browsing activity with
        advertising and analytics partners. It does not stop us from providing
        the core content and functionality of the site.
      </p>

      <h2>Submit a Request</h2>
      <p>
        Visit our <Link href="/help">Help &amp; Support</Link> page and use the
        contact form, noting “Do Not Sell or Share” in your message, and we
        will confirm receipt.
      </p>

      <p>
        For more detail on how we handle data, see our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>

    </StaticPage>
  );
}
