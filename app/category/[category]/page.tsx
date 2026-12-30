import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CATEGORIES,
  getCategory,
  getPostsByCategory,
} from "@/lib/posts";
import { ArticleCard } from "@/components/ArticleCard";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { collectionPageLd, breadcrumbLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/category/[category]">): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) return {};
  const path = `/category/${cat.slug}`;
  return {
    title: cat.name,
    description: cat.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: cat.name,
      description: cat.description,
      url: path,
      images: [{ url: absoluteUrl("/opengraph-image.png"), width: 1200, height: 630 }],
    },
  };
}

export default async function CategoryPage({
  params,
}: PageProps<"/category/[category]">) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();

  const posts = await getPostsByCategory(cat.slug);

  return (
    <>
      <JsonLd
        data={[
          collectionPageLd(cat.name, `/category/${cat.slug}`, posts),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: cat.name, path: `/category/${cat.slug}` },
          ]),
        ]}
      />

      <header className="mb-8 border-t-2 border-[var(--color-accent)] pt-3">
        <h1 className="headline text-4xl">{cat.name}</h1>
        <p className="mt-2 max-w-2xl text-lg text-gray-700">
          {cat.description}
        </p>
      </header>

      <AdSlot id="ad-category-1" />

      {posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <ArticleCard key={post.slug} post={post} priority={i === 0} />
          ))}
        </div>
      ) : (
        <p className="text-gray-600">No articles in this section yet.</p>
      )}
    </>
  );
}
