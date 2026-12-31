"use client";

import { useCallback, useEffect, useState } from "react";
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
  countdownSeconds?: number;
};

let cachedAds: Promise<ActiveAd[]> | null = null;
function fetchActiveAds(): Promise<ActiveAd[]> {
  cachedAds ??= fetch(`${BAIUM_URL}/api/ads/active?channel=${CHANNEL_SLUG}`, { cache: "no-store" })
    .then((res) => (res.ok ? (res.json() as Promise<ActiveAd[]>) : []))
    .catch(() => []);
  return cachedAds;
}

const isVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

/** Full-width ad banner that sits directly above the footer. */
export function FooterAdBanner() {
  const [ad, setAd] = useState<ActiveAd | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [totalSeconds, setTotalSeconds] = useState<number>(8);

  const loadAd = useCallback(async () => {
    const ads = await fetchActiveAds();
    if (ads.length === 0) {
      setAd(null);
      return;
    }
    // Pick a different creative than the header banner when possible.
    const next = ads.length > 1 ? ads[1] : ads[0];
    setAd(next);
    const nextSeconds = next.countdownSeconds ?? 8;
    setCountdown(nextSeconds);
    setTotalSeconds(nextSeconds);
  }, []);

  useEffect(() => {
    loadAd();
  }, [loadAd]);

  // Smooth countdown: update 20×/second and rotate when it hits zero.
  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const intervalMs = 50;
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c === null || c <= 0) return c;
        return Math.max(0, c - intervalMs / 1000);
      });
    }, intervalMs);

    return () => clearInterval(t);
  }, [countdown === null ? null : countdown > 0]);

  useEffect(() => {
    if (countdown === 0) {
      loadAd();
    }
  }, [countdown, loadAd]);

  if (!ad) return null;

  return (
    <div className="w-full bg-white py-6">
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
          {countdown !== null && countdown > 0 && totalSeconds > 0 && (
            <span className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 shadow-md">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="14" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
                <circle
                  cx="16"
                  cy="16"
                  r="14"
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${((totalSeconds - countdown) / totalSeconds) * 87.9645943005142} 87.9645943005142`}
                />
              </svg>
              <span className="relative z-10 text-[10px] font-bold text-white">
                {Math.ceil(countdown)}s
              </span>
            </span>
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
