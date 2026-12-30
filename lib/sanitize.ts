/**
 * Server-side HTML sanitizer for article bodies.
 *
 * Article `contentHtml` is rendered with `dangerouslySetInnerHTML`, so anything
 * in it runs as live HTML in every reader's browser. DB posts arrive via the
 * shared Publish Portal (ondemand) write path, so we scrub the HTML at render
 * time as a safety net: keep the display tags an article needs, strip anything
 * executable (script, iframe, inline event handlers, javascript: URLs, style,
 * etc.). This neutralises stored XSS even if an upstream write path is ever
 * compromised.
 */
import sanitizeHtml from "sanitize-html";

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr",
    "h2", "h3", "h4",
    "ul", "ol", "li",
    "blockquote", "figure", "figcaption",
    "strong", "em", "b", "i", "u", "s", "sup", "sub", "mark", "small",
    "a", "img",
    "table", "thead", "tbody", "tr", "th", "td",
    "code", "pre", "span",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    span: ["class"],
    p: ["class"],
    // tables sometimes carry alignment
    th: ["colspan", "rowspan", "scope"],
    td: ["colspan", "rowspan"],
  },
  // Only safe URL schemes. This blocks javascript:, data: (except images), etc.
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https", "data"] },
  // Force external links to be safe (no reverse-tabnabbing) and open in a new
  // tab. Dofollow on purpose: links in article content are meant to pass SEO
  // value, not be nofollowed.
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      rel: "noopener noreferrer",
      target: "_blank",
    }),
  },
  // Drop the contents of any disallowed executable tags entirely.
  nonTextTags: ["style", "script", "textarea", "option", "noscript"],
};

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}

// Split already-sanitized article HTML roughly at its midpoint, counted in
// top-level block elements, so a mid-article ad slot can sit between the two
// halves instead of only ever appearing above the body. Slices the ORIGINAL
// string at the matched midpoint boundary (rather than reassembling from
// extracted fragments), so nothing in between recognized blocks is ever
// dropped. Falls back to [html, ""] (ad renders after all the content) when
// there aren't enough blocks to split meaningfully.
const BLOCK_RE = /<(p|h[1-6]|ul|ol|blockquote|figure|table)\b[^>]*>[\s\S]*?<\/\1>|<(?:img|hr)\b[^>]*\/?>/gi;

export function splitArticleBody(html: string): [string, string] {
  const ends: number[] = [];
  let m: RegExpExecArray | null;
  BLOCK_RE.lastIndex = 0;
  while ((m = BLOCK_RE.exec(html))) ends.push(BLOCK_RE.lastIndex);
  if (ends.length < 4) return [html, ""];
  const mid = ends[Math.ceil(ends.length / 2) - 1];
  return [html.slice(0, mid), html.slice(mid)];
}
