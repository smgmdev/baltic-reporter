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

let pageSeed: { href: string; value: string } | null = null;
const pendingSlots: { id: string; resolve: (ad: ActiveAd | null) => void }[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function getSeed(): string {
  if (typeof window === "undefined") return "ssr";
  const href = window.location.href;
  if (!pageSeed || pageSeed.href !== href) {
    pageSeed = { href, value: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
  }
  return pageSeed.value;
}

function flush() {
  flushTimer = null;
  const slots = [...pendingSlots];
  pendingSlots.length = 0;
  const ids = slots.map((s) => s.id);
  const seed = getSeed();

  fetch(
    `${BAIUM_URL}/api/ads/assign?channel=${encodeURIComponent(CHANNEL_SLUG)}&slots=${encodeURIComponent(ids.join(","))}&seed=${encodeURIComponent(seed)}`,
    { cache: "no-store" },
  )
    .then((res) => (res.ok ? (res.json() as Promise<Record<string, ActiveAd>>) : ({} as Record<string, ActiveAd>)))
    .then((map) => {
      for (const s of slots) s.resolve(map[s.id] || null);
    })
    .catch(() => {
      for (const s of slots) s.resolve(null);
    });
}

function requestAd(id: string): Promise<ActiveAd | null> {
  return new Promise((resolve) => {
    pendingSlots.push({ id, resolve });
    if (!flushTimer) flushTimer = setTimeout(flush, 0);
  });
}

const isVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

/**
 * 970×250 ad slot. Coordinates with every other <AdSlot> on the same page so
 * that (a) ads change on refresh when more than one is running, and (b) no
 * two slots on the page show the same ad when enough ads are active. Rules
 * are enforced centrally by BAIUM's /api/ads/assign endpoint.
 */
export function AdSlot({ id }: { id: string }) {
  const [ad, setAd] = useState<ActiveAd | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [totalSeconds, setTotalSeconds] = useState<number>(8);

  const loadAd = useCallback(async (refresh = false) => {
    if (refresh && typeof window !== "undefined") {
      pageSeed = null;
    }
    const next = await requestAd(id);
    setAd(next);
    const nextSeconds = next?.countdownSeconds ?? 8;
    setCountdown(nextSeconds);
    setTotalSeconds(nextSeconds);
  }, [id]);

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
      loadAd(true);
    }
  }, [countdown, loadAd]);

  if (!ad) return null;

  return (
    <div className="my-8 flex justify-center">
      <a
        id={id}
        data-ad-slot={id}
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
      {/* Impression beacon — fires once per real page view. */}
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
  );
}
