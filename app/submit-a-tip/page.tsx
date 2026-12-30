import type { Metadata } from "next";
import { StaticPage } from "@/components/StaticPage";
import { ContactForm } from "@/components/ContactForm";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Submit a Tip",
  description: `Have a story for ${siteConfig.name}? Here's how to share news tips and documents securely with our reporters.`,
  alternates: { canonical: "/submit-a-tip" },
};

const TIP_REASONS = [
  "News Tip",
  "Story Idea",
  "Documents or Evidence",
  "Encrypted Submission",
];

export default function SubmitATipPage() {
  return (
    <StaticPage title="Submit a Tip">
      <p>
        Our journalism starts with you. If you have information you believe the
        public should know, {siteConfig.name} wants to hear from you. We review
        every tip and protect the confidentiality of our sources.
      </p>

      <h2>Send a Tip</h2>
      <p>
        Use the form below and select <strong>News Tip</strong> or{" "}
        <strong>Story Idea</strong>. Please include as much detail as you can,
        along with any documents or links that support the story.
      </p>

      <h2>Send Securely</h2>
      <p>
        If you need to share sensitive material, select{" "}
        <strong>Documents or Evidence</strong> or{" "}
        <strong>Encrypted Submission</strong> below and describe what you have.
        A member of our team will follow up with instructions for an encrypted
        channel, including our PGP key if needed.
      </p>

      <h2>Protecting Your Identity</h2>
      <p>
        To stay anonymous, avoid contacting us from a work device or network, and
        do not include identifying details unless necessary. We never reveal the
        identity of a confidential source without explicit permission.
      </p>

      <div className="not-prose mt-8 rounded-lg border border-[var(--color-hair)] p-6">
        <ContactForm
          purposes={TIP_REASONS}
          purposeLabel="Reason"
          purposePlaceholder="What kind of tip?"
        />
      </div>

    </StaticPage>
  );
}
