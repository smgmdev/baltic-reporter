import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { CATEGORIES, getAllPosts, getAllAuthorHandles } from "@/lib/posts";

// Re-render /sitemap.xml at most every 30 minutes (ISR). If the post source is
// ever dynamic (e.g. a DB) again, new articles appear in the sitemap within
// this window without a redeploy. With the current static posts-data.json,
// the sitemap is regenerated on every deploy (i.e. whenever you add a post).
export const revalidate = 1800;

/**
 * Standard XML sitemap, served at /sitemap.xml. Lists the homepage, every
 * category, and every article with an accurate lastModified so crawlers
 * re-fetch only what changed. Image entries help Google Images indexing.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  const latest = posts[0]?.updatedAt ?? new Date().toISOString();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: latest,
      changeFrequency: "hourly",
      priority: 1,
    },
    ...[
      "/about",
      "/advertise",
      "/help",
      "/newsletters",
      "/submit-a-tip",
      "/sitemap",
      "/privacy-policy",
      "/terms-of-service",
      "/do-not-sell",
    ].map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((c) => ({
    url: absoluteUrl(`/category/${c.slug}`),
    lastModified: latest,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const articleRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/article/${post.slug}`),
    lastModified: post.updatedAt,
    changeFrequency: "weekly",
    priority: 0.9,
    images: [absoluteUrl(post.image)],
  }));

  const authorRoutes: MetadataRoute.Sitemap = (await getAllAuthorHandles()).map(
    (handle) => ({
      url: absoluteUrl(`/author/${handle}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    }),
  );

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes, ...authorRoutes];
}
