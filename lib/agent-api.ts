/**
 * Serializers for the agent JSON API under /api/agent. These give AI agents
 * and aggregators a deterministic, structured way to find and read our news,
 * instead of scraping HTML listing pages. Every item carries both the human
 * URL and the clean-markdown URL.
 */
import { absoluteUrl, siteConfig } from "./site";
import { getCategory } from "./posts";
import { htmlToMarkdown } from "./markdown";
import type { Post } from "./posts";

export function articleSummary(post: Post) {
  return {
    title: post.title,
    slug: post.slug,
    url: absoluteUrl(`/article/${post.slug}`),
    markdownUrl: absoluteUrl(`/article/${post.slug}/md`),
    excerpt: post.excerpt,
    category: post.category,
    categoryName: getCategory(post.category)?.name ?? post.category,
    tags: post.tags,
    author: post.author.name,
    image: absoluteUrl(post.image),
    imageAlt: post.imageAlt,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    readingMinutes: post.readingMinutes,
  };
}

export function articleDetail(post: Post) {
  return {
    ...articleSummary(post),
    contentMarkdown: htmlToMarkdown(post.contentHtml),
    canonicalUrl: absoluteUrl(`/article/${post.slug}`),
    license:
      `Free to cite with attribution to ${siteConfig.name} and a link to the canonical URL.`,
  };
}

export const AGENT_JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
} as const;
