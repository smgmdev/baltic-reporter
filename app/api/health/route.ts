import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Always run — never cache — so each hit is a real DB round-trip that keeps the
// Supabase compute warm (the project otherwise idles/pauses between requests).
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const startedAt = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, db: "up", ms: Date.now() - startedAt });
  } catch (err) {
    return NextResponse.json(
      { ok: false, db: "down", error: err instanceof Error ? err.message : "unknown" },
      { status: 503 },
    );
  }
}
