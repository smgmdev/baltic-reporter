/**
 * Instant skeleton shown while a page's server component fetches its data.
 * Mirrors the current homepage layout so the transition feels like the real
 * page is assembling in place rather than swapping to a generic spinner.
 */
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading page">
      {/* Hero — full-bleed two-column lead story. */}
      <section className="relative -mt-6 w-screen -translate-x-1/2 left-1/2 bg-gray-900">
        <div className="grid min-h-[60vh] lg:grid-cols-2">
          <div className="flex flex-col justify-center space-y-4 bg-gray-900 px-6 py-12 lg:px-16 lg:py-16">
            <div className="h-4 w-24 rounded bg-gray-700" />
            <div className="h-10 w-full rounded bg-gray-700" />
            <div className="h-10 w-5/6 rounded bg-gray-700" />
            <div className="h-4 w-full rounded bg-gray-700" />
            <div className="h-4 w-2/3 rounded bg-gray-700" />
            <div className="h-4 w-1/3 rounded bg-gray-700" />
          </div>
          <div className="min-h-[40vh] bg-gray-800 lg:min-h-full" />
        </div>
      </section>

      {/* Today's Mix grid. */}
      <section className="mt-12">
        <div className="mx-auto mb-8 h-8 w-48 rounded bg-gray-200" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[16/10] w-full rounded bg-gray-200" />
              <div className="h-5 w-full rounded bg-gray-200" />
              <div className="h-4 w-5/6 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </section>

      {/* Inline ad slot. */}
      <div className="my-8 h-[250px] w-full rounded bg-gray-200" />

      {/* The Lede feature block. */}
      <section className="relative mt-12 w-screen -translate-x-1/2 left-1/2 bg-gray-100">
        <div className="grid min-h-[55vh] lg:grid-cols-2">
          <div className="flex flex-col items-center justify-center space-y-4 px-6 py-12 lg:px-16 lg:py-16">
            <div className="h-4 w-24 rounded bg-gray-200" />
            <div className="h-10 w-3/4 rounded bg-gray-200" />
            <div className="h-5 w-2/3 rounded bg-gray-200" />
            <div className="h-4 w-1/3 rounded bg-gray-200" />
          </div>
          <div className="min-h-[40vh] bg-gray-200 lg:min-h-full" />
        </div>
      </section>

      {/* Carousel section. */}
      <section className="mt-12">
        <div className="mx-auto mb-2 h-8 w-40 rounded bg-gray-200" />
        <div className="mx-auto mb-8 h-5 w-64 rounded bg-gray-200" />
        <div className="flex gap-6 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-[280px] shrink-0 space-y-3 sm:w-[320px]">
              <div className="aspect-[4/3] w-full rounded bg-gray-200" />
              <div className="h-5 w-full rounded bg-gray-200" />
              <div className="h-4 w-5/6 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </section>

      {/* Profiles feature. */}
      <section className="relative mt-12 w-screen -translate-x-1/2 left-1/2 bg-gray-900">
        <div className="grid min-h-[55vh] lg:grid-cols-2">
          <div className="flex flex-col items-center justify-center space-y-4 px-6 py-12 lg:px-16 lg:py-16">
            <div className="h-4 w-24 rounded bg-gray-700" />
            <div className="h-10 w-3/4 rounded bg-gray-700" />
            <div className="h-5 w-2/3 rounded bg-gray-700" />
            <div className="h-4 w-1/3 rounded bg-gray-700" />
          </div>
          <div className="min-h-[40vh] bg-gray-800 lg:min-h-full" />
        </div>
      </section>

      {/* Second carousel. */}
      <section className="mt-12">
        <div className="mx-auto mb-2 h-8 w-56 rounded bg-gray-200" />
        <div className="mx-auto mb-8 h-5 w-64 rounded bg-gray-200" />
        <div className="flex gap-6 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-[280px] shrink-0 space-y-3 sm:w-[320px]">
              <div className="aspect-[4/3] w-full rounded bg-gray-200" />
              <div className="h-5 w-full rounded bg-gray-200" />
              <div className="h-4 w-5/6 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
