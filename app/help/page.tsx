import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { ContactForm } from "@/components/ContactForm";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Help & Support",
  description: `Find answers to common questions and get support for ${siteConfig.name}.`,
  alternates: { canonical: "/help" },
};

const HELP_REASONS = [
  "Found error in article?",
  "Report a technical problem",
  "Contact us",
];

export default function HelpPage() {
  return (
    <StaticPage title="Help & Support">
      <p>
        Need a hand? Browse the common questions below or reach our team directly
        using the form at the bottom of this page.
      </p>

      <h2>Frequently Asked Questions</h2>

      <h3>How do I subscribe to newsletters?</h3>
      <p>
        Visit the <Link href="/newsletters">Newsletters</Link> page or use the
        Subscribe links in the footer. You can unsubscribe at any time from the
        link in every email.
      </p>

      <h3>How do I follow {siteConfig.name}?</h3>
      <p>
        Subscribe to our <Link href="/feed.xml">RSS feed</Link> or follow us on
        social media to get the latest Baltic stories as they publish.
      </p>

      <h3>I found an error in an article. What should I do?</h3>
      <p>
        We take accuracy seriously. Use the form below and select{" "}
        <strong>Found error in article?</strong>, then include the article link
        and details, and our editors will review it promptly.
      </p>

      <h3>How do I report a technical problem?</h3>
      <p>
        Use the form below and select <strong>Report a technical problem</strong>,
        then describe the issue along with your device and browser, and we’ll help
        you resolve it.
      </p>

      <h2>Contact Us</h2>
      <p>
        For anything else, select <strong>Contact us</strong> below and a member
        of our team will get back to you.
      </p>

      <div className="not-prose mt-8 rounded-lg border border-[var(--color-hair)] p-6">
        <ContactForm
          purposes={HELP_REASONS}
          purposeLabel="Reason"
          purposePlaceholder="Select a reason…"
        />
      </div>
    </StaticPage>
  );
}
