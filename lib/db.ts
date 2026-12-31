import { PrismaClient } from "@prisma/client";

function dbUrlWithLimit() {
  const raw = process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL;
  if (!raw) return undefined;
  const url = new URL(raw);
  if (!url.searchParams.has("connection_limit")) {
    url.searchParams.set("connection_limit", "1");
  }
  return url.toString();
}

// In local dev, bypass the shared PgBouncer pooler (which can hit its client
// limit when many dev servers are running) and connect directly to Postgres.
function devDbUrl() {
  const raw = process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL;
  if (!raw || process.env.NODE_ENV === "production") return dbUrlWithLimit();
  const url = new URL(raw);
  if (url.port === "6543") url.port = "5432";
  url.searchParams.delete("pgbouncer");
  if (!url.searchParams.has("connection_limit")) {
    url.searchParams.set("connection_limit", "1");
  }
  return url.toString();
}

// Reuse a single PrismaClient across hot reloads in dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: devDbUrl() } },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
