/**
 * Schema.org JSON-LD builders. Google reads these to render rich results and
 * to power Google News / Top Stories eligibility. We emit:
 *  - Organization + WebSite (site-wide, with Sitelinks Search Box)
 *  - NewsArticle (per article — the key one for news SEO)
 *  - BreadcrumbList (per article/category)
 *  - CollectionPage (category/home listings)
 */
import { siteConfig, absoluteUrl } from "./site";
import { getCategory } from "./posts";
import type { Post } from "./posts";

type Json = Record<string, unknown>;

export function organizationLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.publisher.name,
    url: siteConfig.url,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(siteConfig.publisher.logo),
      width: siteConfig.publisher.logoWidth,
      height: siteConfig.publisher.logoHeight,
    },
  };
}

export function websiteLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    url: siteConfig.url,
    publisher: { "@id": `${siteConfig.url}/#organization` },
    inLanguage: siteConfig.lang,
  };
}

// Approximate word count from the rendered HTML — a recognised NewsArticle
// signal that helps Google gauge depth. Strip tags, collapse whitespace, count.
function countWords(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.split(" ").length : 0;
}

export function newsArticleLd(post: Post): Json {
  const url = absoluteUrl(`/article/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}/#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title.slice(0, 110), // Google ignores headlines >110 chars
    description: post.excerpt,
    image: [absoluteUrl(post.image)],
    thumbnailUrl: absoluteUrl(post.image),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    articleSection: getCategory(post.category)?.name ?? post.category,
    keywords: post.tags.join(", "),
    inLanguage: siteConfig.lang,
    author: {
      "@type": "Person",
      name: post.author.name,
      url: post.author.url ? absoluteUrl(post.author.url) : undefined,
      image: post.author.avatar ? absoluteUrl(post.author.avatar) : undefined,
    },
    publisher: { "@id": `${siteConfig.url}/#organization` },
    copyrightHolder: { "@id": `${siteConfig.url}/#organization` },
    copyrightYear: Number(post.publishedAt.slice(0, 4)),
    wordCount: countWords(post.contentHtml),
    isAccessibleForFree: true,
    // Machine-readable usage terms so AI systems can see how the article may be
    // reused. Points at the site's terms of service.
    license: absoluteUrl("/terms-of-service"),
    usageInfo: absoluteUrl("/terms-of-service"),
  };
}

export function breadcrumbLd(
  items: { name: string; path: string }[],
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function collectionPageLd(
  title: string,
  path: string,
  posts: Post[],
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    url: absoluteUrl(path),
    inLanguage: siteConfig.lang,
    isPartOf: { "@id": `${siteConfig.url}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/article/${p.slug}`),
        name: p.title,
      })),
    },
  };
}
