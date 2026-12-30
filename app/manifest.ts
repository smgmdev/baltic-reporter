import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/** PWA web app manifest at /manifest.webmanifest — improves mobile/installability
 * signals and gives the browser proper name/theme metadata. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    lang: siteConfig.lang,
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#ffffff",
    theme_color: "#1e4d43",
    categories: ["news", "business", "magazines"],
    icons: [
      // "any" → normal launcher/tab icon; "maskable" → fills Android's adaptive
      // (circle/squircle) icon shape without the logo getting clipped.
      { src: "/icon.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      {
        src: "/icon.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
