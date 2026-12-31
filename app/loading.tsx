/**
 * Instant skeleton shown while the homepage server component fetches its data.
 * Mirrors the current HuffPost-style layout: top section, Latest News grid,
 * mid-page ad, and What’s Happening block.
 */
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading page">
      {/* Top section — large lead + sub-headlines + image + sidebar */}
      <section className="relative -mt-6 w-screen -translate-x-1/2 left-1/2 bg-white py-8">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[1fr_340px]">
          <div className="flex flex-col gap-5">
            <div className="h-12 w-full rounded bg-gray-200" />
            <div className="h-12 w-5/6 rounded bg-gray-200" />
            <div className="h-8 w-2/3 rounded bg-gray-200" />
            <div className="h-8 w-3/4 rounded bg-gray-200" />
            <div className="aspect-[16/9] w-full rounded bg-gray-200" />
            <div className="h-8 w-48 rounded bg-gray-200" />
          </div>

          <div className="space-y-0 divide-y divide-gray-200">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-3 py-4">
                <div className="aspect-square w-20 shrink-0 rounded bg-gray-200" />
                <div className="h-4 w-full self-center rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News — horizontal highlight + grid + Trending sidebar */}
      <section className="mx-auto mt-12 max-w-7xl px-4">
        <div className="mb-5 h-5 w-32 rounded bg-gray-200" />
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="aspect-[16/10] w-full rounded bg-gray-200 sm:w-2/5" />
              <div className="flex flex-1 flex-col justify-center gap-3">
                <div className="h-6 w-full rounded bg-gray-200" />
                <div className="h-6 w-5/6 rounded bg-gray-200" />
                <div className="h-4 w-20 rounded bg-gray-200" />
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[16/10] w-full rounded bg-gray-200" />
                  <div className="h-5 w-full rounded bg-gray-200" />
                  <div className="h-4 w-1/2 rounded bg-gray-200" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-0 divide-y divide-gray-200">
            <div className="mb-3 h-5 w-24 rounded bg-gray-200" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3 py-4">
                <div className="aspect-square w-20 shrink-0 rounded bg-gray-200" />
                <div className="h-4 w-full self-center rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inline ad slot */}
      <div className="mx-auto mt-8 max-w-7xl px-4">
        <div className="h-[250px] w-full rounded bg-gray-200" />
      </div>

      {/* What’s Happening — big vertical + horizontal highlights + grid + Most Read */}
      <section className="mx-auto mt-12 max-w-7xl px-4">
        <div className="mb-5 h-5 w-40 rounded bg-gray-200" />
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr_340px]">
          <div className="space-y-3">
            <div className="aspect-[3/4] w-full rounded bg-gray-200" />
            <div className="h-6 w-full rounded bg-gray-200" />
            <div className="h-6 w-5/6 rounded bg-gray-200" />
            <div className="h-4 w-1/3 rounded bg-gray-200" />
          </div>

          <div className="flex flex-col gap-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-4 sm:flex-row">
                <div className="aspect-[16/10] w-full rounded bg-gray-200 sm:w-2/5" />
                <div className="flex flex-1 flex-col justify-center gap-3">
                  <div className="h-6 w-full rounded bg-gray-200" />
                  <div className="h-6 w-5/6 rounded bg-gray-200" />
                  <div className="h-4 w-28 rounded bg-gray-200" />
                </div>
              </div>
            ))}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[16/10] w-full rounded bg-gray-200" />
                  <div className="h-5 w-full rounded bg-gray-200" />
                  <div className="h-4 w-1/2 rounded bg-gray-200" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-0 divide-y divide-gray-200">
            <div className="mb-3 h-5 w-24 rounded bg-gray-200" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3 py-4">
                <div className="aspect-square w-20 shrink-0 rounded bg-gray-200" />
                <div className="h-4 w-full self-center rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
