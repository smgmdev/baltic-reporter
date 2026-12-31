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
      {
        protocol: "https",
        hostname: "media.baltictimes.com",
        pathname: "/media/photos/**",
      },
    ],
  },

  // www -> apex redirect, done in code so the setting survives project rebuilds.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.balticreporter.com" }],
        destination: "https://balticreporter.com/:path*",
        permanent: true,
      },
    ];
  },

  // Security + crawler-friendly headers applied to every route.
  // Article content negotiation (Accept: text/markdown -> the /md variant) is
  // handled in proxy.ts, which runs before the CDN cache and so works reliably
  // on Vercel for cached static pages.

  async headers() {
    // CSP is applied in production only. The dev server relies on eval +
    // websockets for Fast Refresh, which a strict policy would break.
    // 'unsafe-inline' is required for Next's inline hydration bootstrap and the
    // gtag snippet (no nonce pipeline).
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
      "form-action 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      // Ad creatives can be video.
      "media-src 'self' https:",
      "font-src 'self' data:",
      "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://baium.net",
      "manifest-src 'self'",
      "worker-src 'self'",
      "upgrade-insecure-requests",
    ].join("; ");

    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-DNS-Prefetch-Control", value: "on" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
      },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      ...(process.env.NODE_ENV === "production"
        ? [{ key: "Content-Security-Policy", value: csp }]
        : []),
    ];

    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
