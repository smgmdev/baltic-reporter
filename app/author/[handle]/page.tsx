import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  getAuthorByHandle,
  getAllAuthorHandles,
  getPostsByAuthor,
} from "@/lib/posts";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";

export const revalidate = 60;

export async function generateStaticParams() {
  const handles = await getAllAuthorHandles();
  return handles.map((handle) => ({ handle }));
}

export async function generateMetadata({
  params,
}: PageProps<"/author/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const author = await getAuthorByHandle(handle);
  if (!author) return {};
  const path = `/author/${handle}`;
  const description = author.bio || `Articles by ${author.name} on ${siteConfig.name}.`;
  return {
    title: author.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "profile",
      title: author.name,
      description,
      url: path,
      images: [{ url: absoluteUrl("/opengraph-image.png"), width: 1200, height: 630 }],
    },
  };
}

export default async function AuthorPage({
  params,
}: PageProps<"/author/[handle]">) {
  const { handle } = await params;
  const author = await getAuthorByHandle(handle);
  if (!author) notFound();

  const posts = await getPostsByAuthor(handle);
  const path = `/author/${handle}`;

  const personLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: author.name,
      url: absoluteUrl(path),
      image: author.avatar ? absoluteUrl(author.avatar) : undefined,
      description: author.bio || undefined,
    },
  };

  return (
    <>
      <JsonLd
        data={[
          personLd,
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: author.name, path },
          ]),
        ]}
      />

      <header className="mb-8 flex items-center gap-4 border-t-2 border-[var(--color-accent)] pt-5">
        {author.avatar ? (
          <Image
            src={author.avatar}
            alt={author.name}
            width={72}
            height={72}
            className="h-18 w-18 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-200 text-gray-500">
            {author.name.slice(0, 1)}
          </div>
        )}
        <div>
          <p className="eyebrow">Author</p>
          <h1 className="headline text-3xl">{author.name}</h1>
          {author.bio && (
            <p className="mt-1 max-w-2xl text-gray-600">{author.bio}</p>
          )}
        </div>
      </header>

      <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wide">
        Latest by {author.name}
      </h2>
      {posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <ArticleCard key={post.slug} post={post} priority={i === 0} />
          ))}
        </div>
      ) : (
        <p className="text-gray-600">No articles yet.</p>
      )}
    </>
  );
}
