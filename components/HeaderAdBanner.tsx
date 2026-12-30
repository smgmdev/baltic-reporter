"use client";

import { useEffect, useState } from "react";
import { AdBadge } from "./AdBadge";

const BAIUM_URL = process.env.NEXT_PUBLIC_BAIUM_URL || "https://baium.net";
const CHANNEL_SLUG = process.env.NEXT_PUBLIC_BAIUM_CHANNEL || "balticreporter";

type ActiveAd = {
  orderId: string;
  imageUrl: string;
  imageAlt: string;
  targetUrl: string;
  clickUrl: string;
  viewUrl: string;
};

let cachedAds: Promise<ActiveAd[]> | null = null;
function fetchActiveAds(): Promise<ActiveAd[]> {
  cachedAds ??= fetch(`${BAIUM_URL}/api/ads/active?channel=${CHANNEL_SLUG}`, { cache: "no-store" })
    .then((res) => (res.ok ? (res.json() as Promise<ActiveAd[]>) : []))
    .catch(() => []);
  return cachedAds;
}

const isVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

/** Full-width billboard ad that sits above the masthead. */
export function HeaderAdBanner() {
  const [ad, setAd] = useState<ActiveAd | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchActiveAds().then((ads) => {
      if (cancelled || ads.length === 0) return;
      setAd(ads[0]);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ad) return null;

  return (
    <div className="w-full bg-[#1e4d43] py-4">
      <div className="mx-auto flex max-w-6xl justify-center px-4">
        <a
          href={ad.clickUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          aria-label={ad.imageAlt || "Advertisement"}
          className="relative block w-full overflow-hidden"
          style={{ maxWidth: 970, aspectRatio: "970 / 250" }}
        >
          {isVideo(ad.imageUrl) ? (
            <video
              src={ad.imageUrl}
              autoPlay
              muted
              loop
              playsInline
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={ad.imageUrl}
              alt={ad.imageAlt || "Advertisement"}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
          <AdBadge />
        </a>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ad.viewUrl}
          alt=""
          aria-hidden="true"
          width={1}
          height={1}
          style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
        />
      </div>
    </div>
  );
}
