/**
 * Renders JSON-LD structured data. Pass a single object or an array; each
 * object is emitted in its OWN <script type="application/ld+json"> tag so every
 * block has a top-level @context. (A single <script> holding a JSON array is
 * valid to Google but trips some structured-data readers that assume the root
 * is an object and call root["@context"].toLowerCase().)
 *
 * Server component — the markup ships in the initial HTML so crawlers see it
 * without executing JavaScript.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          // JSON.stringify escapes quotes; we also neutralise any literal "<"
          // so a "</script>" in the data can't break out of the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(item).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
}
