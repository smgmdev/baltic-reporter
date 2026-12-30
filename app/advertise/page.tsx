import type { Metadata } from "next";
import { StaticPage } from "@/components/StaticPage";
import { ContactForm } from "@/components/ContactForm";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Advertise",
  description: `Reach an engaged, Baltic-focused audience by advertising with ${siteConfig.name}.`,
  alternates: { canonical: "/advertise" },
};

export default function AdvertisePage() {
  return (
    <StaticPage title="Advertise With Us">
      <p>
        {siteConfig.name} offers advertising and content partnerships that put
        your message in front of a highly engaged audience interested in Baltic
        news, politics, economy, immigration, and daily life.
      </p>

      <h2>Why Advertise With Us</h2>
      <ul>
        <li>A premium, brand-safe editorial environment.</li>
        <li>Readers based in the Baltic region and abroad who follow Baltic affairs.</li>
        <li>Placement across the website, newsletters, and social channels.</li>
      </ul>

      <h2>What We Offer</h2>
      <ul>
        <li>
          <strong>Display advertising.</strong> Banner and native ad placements
          across the site.
        </li>
        <li>
          <strong>Sponsored content.</strong> Publish branded editorial stories
          written to fit our newsroom style.
        </li>
        <li>
          <strong>Press releases.</strong> Distribute company or organisation
          announcements to our audience.
        </li>
        <li>
          <strong>Newsletters.</strong> Reach subscribers directly through
          dedicated or integrated newsletter placements.
        </li>
      </ul>

      <h2>Get in Touch</h2>
      <p>
        Tell us what you have in mind and a member of our partnerships team will
        respond within two business days.
      </p>

      <ContactForm />
    </StaticPage>
  );
}
