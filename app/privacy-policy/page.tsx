import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { siteConfig } from "@/lib/site";

const UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses, and protects your personal information.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <StaticPage title="Privacy Policy" updated={UPDATED}>
      <p>
        This Privacy Policy explains how {siteConfig.name} (“we”, “us”) collects,
        uses, and safeguards information when you visit our website.
      </p>

      <h2>Information We Collect</h2>
      <p>
        We may collect information you provide directly (such as your email
        address when subscribing to a newsletter) and information collected
        automatically, including your IP address, browser type, pages viewed,
        and similar usage data gathered through cookies and analytics tools.
      </p>

      <h2>How We Use Information</h2>
      <p>
        We use the information to deliver and improve our content, personalize
        your experience, send communications you have requested, measure
        audience engagement, and maintain the security of the service.
      </p>

      <h2>Cookies</h2>
      <p>
        We use cookies and similar technologies by default to operate the site,
        remember your preferences, and understand how the site is used. They are
        enabled automatically when you visit — we do not provide an on-site
        cookie opt-in or preference center. If you have any requests or questions
        about cookies or tracking, please contact us at the address below.
      </p>

      <h2>Sharing of Information</h2>
      <p>
        We do not sell your personal information. We may share data with
        service providers who help us operate the site, or when required by law.
        See <Link href="/do-not-sell">Do Not Sell or Share My Personal Information</Link>{" "}
        for your choices.
      </p>

      <h2>Your Rights</h2>
      <p>
        Depending on your location, you may have rights to access, correct, or
        delete your personal information, or to object to certain processing. To
        exercise these rights, contact us at the address below.
      </p>

      <h2>Data Retention &amp; Security</h2>
      <p>
        We retain personal information only as long as necessary for the
        purposes described here, and we apply reasonable safeguards to protect it
        against unauthorized access.
      </p>

      <h2>Contact</h2>
      <p>
        For privacy questions, visit our{" "}
        <Link href="/help">Help &amp; Support</Link> page and use the contact form.
      </p>

    </StaticPage>
  );
}
