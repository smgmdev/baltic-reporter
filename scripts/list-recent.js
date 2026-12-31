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

(async () => {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter" },
    orderBy: { publishedAt: "desc" },
    take: 15,
    select: { title: true, slug: true, publishedAt: true },
  });
  console.log(
    posts
      .map((p) => `${p.publishedAt.toISOString()} ${p.slug} - ${p.title}`)
      .join("\n")
  );
  await prisma.$disconnect();
})();
