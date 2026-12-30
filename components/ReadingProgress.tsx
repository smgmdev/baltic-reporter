"use client";

import { useEffect, useState } from "react";

/**
 * Reading-progress indicator for article pages. A thin accent bar pinned to the
 * top of the viewport fills as the reader scrolls through the target article,
 * and a compact pill shows the estimated time left. Progress is measured
 * against the article element itself (not the whole page) so it reflects actual
 * body length — sidebars and footers don't skew it.
 */
export function ReadingProgress({
  targetId,
  minutes,
}: {
  targetId: string;
  minutes?: number;
}) {
  const [progress, setProgress] = useState(0);
  // Top offset for the bar = height of the sticky site header, so the bar sits
  // flush under the section-nav submenu rather than at the very top edge.
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const header = document.querySelector("body > header");
    if (!header) return;
    const measure = () => setHeaderHeight(header.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(header);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      // Distance the article can scroll past the viewport top, and how far we
      // already have. Before the article starts, scrolled is negative → 0%.
      const distance = rect.height - window.innerHeight;
      const scrolled = -rect.top;
      const pct =
        distance > 0 ? (scrolled / distance) * 100 : scrolled >= 0 ? 100 : 0;
      setProgress(Math.min(100, Math.max(0, pct)));
    };
    // Coalesce scroll events to one update per animation frame.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId]);

  const remaining =
    minutes && minutes > 0
      ? Math.max(1, Math.ceil(minutes * (1 - progress / 100)))
      : null;
  const done = progress >= 99.5;

  return (
    <>
      {/* Progress bar — pinned flush under the sticky header / section nav.
          Fades out once the reader hits the end, fades back in on scroll up. */}
      <div
        className={`fixed inset-x-0 z-30 h-1 transition-opacity duration-500 ease-out ${
          done ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        style={{ top: headerHeight }}
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div
          className="h-full bg-[var(--color-accent)] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Time-left pill — desktop only; fades out once the reader finishes. */}
      {remaining !== null && (
        <div
          aria-hidden="true"
          className={`fixed bottom-6 right-6 z-50 hidden items-center gap-1.5 rounded-full border border-[var(--color-hair)] bg-white/90 px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm backdrop-blur transition-opacity duration-300 lg:flex ${
            done ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-[var(--color-accent)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2 2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 2h6" strokeLinecap="round" />
          </svg>
          {`${remaining} min left`}
        </div>
      )}
    </>
  );
}
