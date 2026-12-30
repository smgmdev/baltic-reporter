import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const revalidate = 300; // was 3600 - kept short so a changed/removed post surfaces to aggregators quickly

/** Escape the five XML-significant characters (for attribute and text nodes). */
function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Wrap HTML in CDATA, neutralising any literal "]]>" that would close it early. */
function cdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

/** Resolve a site-relative image path to an absolute URL, leaving absolute URLs untouched. */
function toAbsolute(image: string): string {
  return /^https?:\/\//i.test(image) ? image : absoluteUrl(image);
}

/** Best-effort MIME type from a file extension, defaulting to JPEG. */
function mimeFromUrl(url: string): string {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
  switch (ext) {
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "svg":
      return "image/svg+xml";
    case "avif":
      return "image/avif";
    default:
      return "image/jpeg";
  }
}

/**
 * RSS 2.0 feed at /feed.xml with full-text and media extensions.
 *
 * Each item carries the complete article body in <content:encoded> (feature
 * image prepended, so full-text readers show it) alongside the plain <description>
 * summary, plus the lead image as an <enclosure>, <media:content>, and
 * <media:thumbnail> so aggregators and social embeds pick up a real picture.
 */
export async function GET() {
  const posts = await getAllPosts();
  const lastBuild = new Date(posts[0]?.updatedAt ?? Date.now()).toUTCString();

  const items = posts
    .map((post) => {
      const url = absoluteUrl(`/article/${post.slug}`);
      const imageUrl = post.image ? toAbsolute(post.image) : "";
      const imageType = imageUrl ? mimeFromUrl(imageUrl) : "";
      const credit = post.imageCredit ? ` (${post.imageCredit})` : "";

      // Feature image prepended to the body so full-text readers render it inline.
      const figure = imageUrl
        ? `<figure><img src="${xml(imageUrl)}" alt="${xml(post.imageAlt ?? post.title)}" />` +
          (post.imageCredit
            ? `<figcaption>${xml(post.imageAlt ?? "")}${xml(credit)}</figcaption>`
            : "") +
          `</figure>`
        : "";
      const fullHtml = `${figure}${post.contentHtml}`;

      const media = imageUrl
        ? `
      <enclosure url="${xml(imageUrl)}" type="${imageType}" length="0" />
      <media:content url="${xml(imageUrl)}" medium="image" type="${imageType}">
        <media:title type="plain">${xml(post.imageAlt ?? post.title)}</media:title>${
          post.imageCredit
            ? `\n        <media:credit role="photographer" scheme="urn:ebu">${xml(post.imageCredit)}</media:credit>`
            : ""
        }
      </media:content>
      <media:thumbnail url="${xml(imageUrl)}" />`
        : "";

      return `    <item>
      <title>${xml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${xml(post.excerpt)}</description>
      <content:encoded>${cdata(fullHtml)}</content:encoded>
      <category>${xml(post.category)}</category>
      <dc:creator>${xml(post.author.name)}</dc:creator>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>${media}
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${xml(siteConfig.name)}</title>
    <link>${siteConfig.url}</link>
    <description>${xml(siteConfig.description)}</description>
    <language>${siteConfig.lang}</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
