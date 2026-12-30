import Link from "next/link";
import type { Metadata } from "next";

// Keep soft-404 content out of the index.
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
        404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold">This page doesn’t exist</h1>
      <p className="mt-3 text-gray-600">
        The article may have moved or been removed.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
      >
        Back to the homepage
      </Link>
    </div>
  );
}
