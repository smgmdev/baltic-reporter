"use client";

import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/format";

/**
 * Relative timestamp ("5 min ago", "2h ago", "yesterday", or a date) computed
 * in the browser, so it reflects the viewer's real current time and stays
 * accurate even when the page is statically cached. Recomputes once a minute.
 *
 * Renders a server value first to keep the markup populated and SEO-friendly;
 * the client corrects it on mount (suppressHydrationWarning covers the brief
 * difference between the cached server value and the live client value).
 */
export function TimeAgo({
  iso,
  className,
}: {
  iso: string;
  className?: string;
}) {
  const [label, setLabel] = useState(() => timeAgo(iso));

  useEffect(() => {
    const tick = () => setLabel(timeAgo(iso));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [iso]);

  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {label}
    </time>
  );
}
