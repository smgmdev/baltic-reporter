/**
 * Instant skeleton shown while an article's server component fetches its data.
 * Mirrors the current article layout: left sticky share rail, centered article
 * column with feature image, and a full-bleed "Read More" rail below.
 */
export default function ArticleLoading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading article">
      <div className="mx-auto mt-4 max-w-7xl px-4 lg:mt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[4rem_minmax(0,720px)] lg:justify-center">
          {/* Left sticky share rail */}
          <aside className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-offset)+1rem)] flex flex-col items-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 w-10 rounded-full bg-gray-200" />
              ))}
            </div>
          </aside>

          <article>
            {/* Breadcrumb */}
            <div className="mb-4 h-4 w-32 rounded bg-gray-200" />

            {/* Category eyebrow */}
            <div className="mb-2 h-3 w-20 rounded bg-gray-200" />

            {/* Headline */}
            <div className="mb-3 h-10 w-full rounded bg-gray-200" />
            <div className="mb-3 h-10 w-5/6 rounded bg-gray-200" />

            {/* Excerpt */}
            <div className="mb-5 h-5 w-full rounded bg-gray-200" />
            <div className="mb-5 h-5 w-4/5 rounded bg-gray-200" />

            {/* Byline */}
            <div className="mb-4 h-4 w-2/3 rounded bg-gray-200" />

            {/* Mobile share bar */}
            <div className="mb-6 flex gap-2 lg:hidden">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 w-10 rounded-full bg-gray-200" />
              ))}
            </div>

            {/* Feature image */}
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

            {/* Mid-article ad */}
            <div className="my-8 h-[250px] w-full rounded bg-gray-200" />

            {/* More body copy */}
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-4 rounded bg-gray-200"
                  style={{ width: `${[100, 94, 100, 90, 100, 80][i]}%` }}
                />
              ))}
            </div>

            {/* Tags */}
            <div className="mt-10 flex flex-wrap gap-2 border-t border-gray-200 pt-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-8 w-20 rounded-full bg-gray-200" />
              ))}
            </div>
          </article>
        </div>
      </div>

      {/* Read More — full-bleed rail */}
      <div className="relative mt-16 w-screen -translate-x-1/2 left-1/2 border-t border-gray-200 bg-white pt-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto mb-10 h-8 w-32 rounded bg-gray-200" />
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
