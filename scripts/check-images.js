// Check every baltic-reporter feature image URL for HTTP 200.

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

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter" },
    select: { slug: true, image: true },
    orderBy: { publishedAt: "desc" },
  });

  for (const p of posts) {
    await sleep(300);
    try {
      const res = await fetch(p.image, { method: "HEAD", headers: { "User-Agent": "BalticReporter/1.0" } });
      console.log(res.status, p.slug, p.image);
    } catch (e) {
      console.log("ERR", p.slug, p.image, e.message);
    }
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
