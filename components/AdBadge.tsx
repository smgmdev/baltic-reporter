"use client";

import { useEffect, useRef, useState } from "react";

/** Small disclosure badge, pinned to the ad slot's top-right corner — square
 *  corners, grey, present whether the slot is showing a placeholder or a
 *  live creative. Clicking it toggles a black tooltip explaining the slot
 *  (this never follows the ad slot's own click-through link, and contains
 *  no link of its own); clicking anywhere outside the badge closes it. */
export function AdBadge() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickAway(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickAway);
    return () => document.removeEventListener("mousedown", handleClickAway);
  }, [open]);

  return (
    <span
      ref={containerRef}
      className="absolute right-0 top-0 flex"
      onClick={(e) => {
        // The badge sits inside the ad slot's own click-through <a>; stop
        // the click here so toggling the tooltip never triggers that link.
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer bg-gray-500 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-white"
        style={{ borderRadius: 0 }}
      >
        Advertisement
      </button>
      {open && (
        <span
          className="absolute right-0 top-full z-10 block w-max max-w-[260px] cursor-default whitespace-normal bg-black px-3 py-1.5 text-sm font-bold normal-case tracking-normal text-white shadow-md"
          style={{ borderRadius: 0 }}
        >
          This is an ad content. You can run ad content via{" "}
          <span
            role="link"
            tabIndex={0}
            // This badge sits inside the ad slot's own click-through <a>, so
            // a real nested <a> here is invalid HTML — browsers silently
            // restructure nested anchors, which breaks both the click and
            // hydration. Open the link imperatively instead, and stop the
            // click from reaching the outer handler (which otherwise
            // prevents/stops all clicks on this badge).
            onClick={(e) => {
              e.stopPropagation();
              window.open("https://baium.net", "_blank", "noopener,noreferrer");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                window.open("https://baium.net", "_blank", "noopener,noreferrer");
              }
            }}
            className="inline-flex cursor-pointer items-center gap-1 text-[#4da3ff] underline hover:no-underline"
          >
            baium.net
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3 w-3"
              aria-hidden="true"
            >
              <path d="M15 3h6v6" />
              <path d="M10 14 21 3" />
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            </svg>
          </span>
        </span>
      )}
    </span>
  );
}
