import { getSearchIndex } from "@/lib/posts";

// The index is small and changes rarely — cache it; the client filters it
// live as the user types, so no per-keystroke server round-trips.
export const revalidate = 3600;

export async function GET() {
  const index = await getSearchIndex();
  return Response.json(index, {
    headers: {
      "Cache-Control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
