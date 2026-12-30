/**
 * Shared shell for static content pages (legal, info). Uses the same
 * `.article-body` typography as articles for consistent styling.
 */
export function StaticPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="headline text-4xl">{title}</h1>
        {updated && (
          <p className="mt-2 text-sm text-gray-500">Last updated: {updated}</p>
        )}
      </header>
      <div className="article-body">{children}</div>
    </article>
  );
}
