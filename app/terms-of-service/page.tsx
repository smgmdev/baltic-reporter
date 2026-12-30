import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { siteConfig } from "@/lib/site";

const UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms and conditions governing your use of ${siteConfig.name}.`,
  alternates: { canonical: "/terms-of-service" },
};

export default function TermsOfServicePage() {
  return (
    <StaticPage title="Terms of Service" updated={UPDATED}>
      <p>
        Welcome to {siteConfig.name}. By accessing or using our website, you
        agree to be bound by these Terms of Service and our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>. If you do not agree,
        please do not use the site.
      </p>

      <h2>1. Use of the Service</h2>
      <p>
        You may access and read our content for personal, non-commercial use.
        You agree not to misuse the service, interfere with its operation, or
        attempt to access it using a method other than the interface and
        instructions we provide.
      </p>

      <h2>2. Intellectual Property</h2>
      <p>
        Much of the content published on {siteConfig.name}, including articles,
        graphics, logos, and trademarks, is owned by or licensed to us and is
        protected by applicable intellectual-property laws. Some content is
        provided by or belongs to third parties and remains the property of its
        respective owners. You may not reproduce, distribute, or create
        derivative works from our content without our prior written permission.
      </p>

      <h2>3. User Conduct</h2>
      <p>
        When interacting with the service you agree not to post unlawful,
        defamatory, or infringing material, and not to engage in any activity
        that could harm the service or other users.
      </p>

      <h2>4. Disclaimers</h2>
      <p>
        The service is provided “as is” without warranties of any kind. While we
        strive for accuracy, we do not guarantee that content is complete,
        current, or error-free, and it should not be relied upon as financial,
        legal, or professional advice.
      </p>
      <p>
        Some content available on the site may belong to or originate from third
        parties — including advertisers, contributors, syndicated sources, and
        external links. We do not control and are not responsible for all of the
        content you find on the site, and any views expressed in third-party
        content do not necessarily reflect those of {siteConfig.name}.
      </p>

      <h2>5. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by law, {siteConfig.name} shall not be
        liable for any indirect, incidental, or consequential damages arising
        from your use of the service.
      </p>

      <h2>6. Changes to These Terms</h2>
      <p>
        We may update these Terms from time to time. Continued use of the
        service after changes take effect constitutes acceptance of the revised
        Terms.
      </p>

    </StaticPage>
  );
}
