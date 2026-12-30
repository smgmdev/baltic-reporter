/**
 * Deterministic HTML -> Markdown for article bodies. The body only ever
 * contains <p> and <h2> tags (see the publish scripts), so this small, explicit
 * pass is enough and avoids pulling in a heavy dependency. Shared by the
 * per-article /md route and the agent JSON API.
 */
export function htmlToMarkdown(html: string): string {
  return html
    .replace(/<h2>([\s\S]*?)<\/h2>/gi, (_m, t) => `\n## ${stripInline(t)}\n`)
    .replace(/<p>([\s\S]*?)<\/p>/gi, (_m, t) => `\n${stripInline(t)}\n`)
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function stripInline(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
