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

// Round-robin index shared across every <AdSlot> on the current page (and
// persisted for the session). BAIUM already rotates the list on every call to
// /api/ads/active; this layer simply makes sure that, when more than one ad is
// active, consecutive slots on the same page do not repeat the same creative.
let nextAdIndex = 0;
function takeNext<T>(items: T[]): T {
  const item = items[nextAdIndex % items.length];
  nextAdIndex += 1;
  return item;
}

/** Keep one placement per distinct creative so slots rotate through different
 *  ads, not through redundant copies of the same image/campaign. */
function uniqueCreatives(ads: ActiveAd[]): ActiveAd[] {
  const seen = new Set<string>();
  return ads.filter((ad) => {
    const key = `${ad.imageUrl}|${ad.targetUrl}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const isVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

/**
 * Fetches BAIUM's live ads for this channel from the BROWSER, not during
 * server rendering, and shares one in-flight/cached request across every
 * <AdSlot> instance on the page (module-level, resets on a fresh page load).
 *
 * This used to be a server-side `fetch(..., { cache: "no-store" })` — but an
 * uncached fetch anywhere in a page's server render forces that WHOLE route
 * to be dynamically rendered on every request (this Next version has no
 * Cache Components/PPR to isolate just the ad slot as a static "hole"
 * without it). That silently cost the entire site its ISR caching the
 * moment ad slots were added: home, every category, and every article were
 * being fully re-rendered — DB reads, everything — on every single
 * pageview, which is what made pages feel slow to open. Fetching
 * client-side (same pattern most ad networks use) keeps the rest of the
 * page static/ISR'd; the ad itself fills in moments after the page paints
 * instead of blocking it.
 *
 * Note: this also drops the server-side AI-crawler view-counting that used
 * to run here (via headers() + a crawler UA list) — those crawlers fetch
 * raw HTML but essentially never execute JS or load embedded images, so
 * they were never going to fire the client-side view pixel either way.
 * Accepted tradeoff, same as the other channel sites.
 */
let cachedAds: Promise<ActiveAd[]> | null = null;
function fetchActiveAds(): Promise<ActiveAd[]> {
  cachedAds ??= fetch(`${BAIUM_URL}/api/ads/active?channel=${CHANNEL_SLUG}`, { cache: "no-store" })
    .then((res) => (res.ok ? (res.json() as Promise<ActiveAd[]>) : []))
    .catch(() => []);
  return cachedAds;
}

/**
 * 970×250 ad slot. Fetches BAIUM's live ads for this channel client-side and
 * renders one — object-fit: cover within a locked 970:250 aspect ratio (not
 * a fixed pixel height), so the full creative always shows regardless of how
 * wide the slot renders — a fixed height previously let a narrower content
 * column squash the box into a different aspect ratio, cropping both edges.
 * Deliberately does NOT break out of its own column width: some channel
 * layouts put a sidebar (related articles, latest posts) directly beside the
 * main column, and a wider breakout there paints over it. The slot stays
 * within whatever width its container gives it, capped at 970px. Renders
 * nothing (zero height) until an ad resolves, and stays empty if nothing's
 * currently running or BAIUM can't be reached.
 */
export function AdSlot({ id }: { id: string }) {
  const [ad, setAd] = useState<ActiveAd | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchActiveAds().then((ads) => {
      if (cancelled || ads.length === 0) return;
      const distinct = uniqueCreatives(ads);
      if (distinct.length === 0) return;
      setAd(takeNext(distinct));
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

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
        <AdBadge />
      </a>
      {/* Impression beacon — fires once per real page view (not throttled by
          fetchActiveAds' cache the way counting inside /api/ads/active itself
          would be). Never visible; purely a network request. */}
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
