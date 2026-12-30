/**
 * Instant skeleton shown while an article's server component fetches its data.
 * App Router renders this at the Suspense boundary the moment a link is clicked,
 * so navigation feels immediate even when the article is still loading.
 * Mirrors the current article layout: centered single column for the article
 * body, then a full-bleed "Read More" rail below it.
 */
export default function ArticleLoading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading article">
      <div className="mx-auto max-w-3xl">
        {/* Breadcrumb / category */}
        <div className="mb-4 h-4 w-32 rounded bg-gray-200" />

        {/* Headline */}
        <div className="mb-3 h-10 w-full rounded bg-gray-200" />
        <div className="mb-3 h-10 w-3/4 rounded bg-gray-200" />

        {/* Meta / byline */}
        <div className="mb-6 h-5 w-2/3 rounded bg-gray-200" />

        {/* Hero image */}
        <div className="mb-8 aspect-[16/9] w-full rounded-lg bg-gray-200" />

        {/* Body copy */}
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-4 rounded bg-gray-200"
              style={{ width: `${[100, 96, 88, 100, 92, 100, 84, 70][i]}%` }}
            />
          ))}
        </div>

        {/* Social share links */}
        <div className="mt-10 flex justify-center gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 w-10 rounded-full bg-gray-200" />
          ))}
        </div>

        {/* Tags */}
        <div className="mt-10 flex flex-wrap gap-2 border-t border-gray-200 pt-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-8 w-20 rounded-full bg-gray-200" />
          ))}
        </div>
      </div>

      {/* Read More — full-bleed, matching the real article page. */}
      <div className="relative mt-16 w-screen -translate-x-1/2 left-1/2 border-t border-gray-200 bg-white pt-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto mb-10 h-8 w-40 rounded bg-gray-200" />
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[16/10] w-full rounded bg-gray-200" />
                <div className="h-3 w-20 rounded bg-gray-200" />
                <div className="h-6 w-full rounded bg-gray-200" />
                <div className="h-6 w-5/6 rounded bg-gray-200" />
                <div className="h-4 w-1/2 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
