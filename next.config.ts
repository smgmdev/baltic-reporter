import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the on-screen dev indicator (the floating "N" route/bundler menu).
  // Dev-only UI anyway — never rendered in production. Errors still surface.
  devIndicators: false,

  // Emit modern image formats — smaller files, better Core Web Vitals (LCP).
  images: {
    formats: ["image/avif", "image/webp"],
    // The starter ships SVG placeholders. next/image refuses SVG unless opted
    // in, because SVGs can contain scripts. The CSP below sandboxes them.
    // When you switch to real raster photos (jpg/png/webp) you can delete this.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Supabase storage host that serves article feature images. Without this,
    // next/image returns 400 for remote images and photos never render.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "https",
        hostname: "xtexpdizurcumsxldork.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },

  // Security + crawler-friendly headers applied to every route.
  // Article content negotiation (Accept: text/markdown -> the /md variant) is
  // handled in proxy.ts, which runs before the CDN cache and so works reliably
  // on Vercel for cached static pages.

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
