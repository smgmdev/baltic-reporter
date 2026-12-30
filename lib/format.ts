/** Human-readable date. Deterministic (UTC) so server and client render the
 * same string — avoids hydration mismatches. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/**
 * Relative "time ago" label for listings, calendar-aware:
 *   under 1 min        -> "just now"
 *   under 1 hour       -> "5m ago"
 *   earlier today      -> "3h ago"
 *   previous calendar day -> "yesterday"
 *   older              -> absolute date ("June 4, 2026")
 *
 * "yesterday" is based on the local calendar day (not a fixed 24-48h window),
 * so a post from late yesterday reads "yesterday" even if only a few hours old.
 * Best rendered client-side (see TimeAgo) so it reflects the viewer's clock.
 */
export function timeAgo(iso: string): string {
  const then = new Date(iso);
  const now = new Date();
  const diffSec = Math.max(0, Math.round((now.getTime() - then.getTime()) / 1000));
  const min = Math.floor(diffSec / 60);
  const hr = Math.floor(min / 60);

  if (diffSec < 60) return "just now";
  if (min < 60) return `${min}m ago`;

  // Compare local calendar days for "today" vs "yesterday".
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfThen = new Date(
    then.getFullYear(),
    then.getMonth(),
    then.getDate(),
  );
  const dayDiff = Math.round(
    (startOfToday.getTime() - startOfThen.getTime()) / 86_400_000,
  );

  if (dayDiff <= 0) return `${hr}h ago`; // same calendar day
  if (dayDiff === 1) return "yesterday"; // previous calendar day
  return formatDate(iso);
}
