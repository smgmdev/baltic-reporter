// Delete every post in the database. Run: node scripts/delete-all-articles.js
require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL } },
});

const BRANDS = ["baltic-reporter", "balticreporter"];

(async () => {
  const before = await prisma.post.count({ where: { brand: { in: BRANDS } } });
  const result = await prisma.post.deleteMany({ where: { brand: { in: BRANDS } } });
  const after = await prisma.post.count({ where: { brand: { in: BRANDS } } });
  console.log(`Deleted ${result.count} Baltic Reporter articles (before: ${before}, after: ${after}).`);
  console.log("WARNING: this database is shared across all media channels; only brand in " + JSON.stringify(BRANDS) + " rows were removed.");
  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
