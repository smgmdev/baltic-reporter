require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { PrismaClient } = require("@prisma/client");

const databaseUrl = process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });

(async () => {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter" },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, title: true, contentHtml: true, publishedAt: true },
  });

  const sourceUrlRegex = /href="(https:\/\/www\.baltictimes\.com\/[^"]+)"/;
  const results = posts.map((p) => {
    const match = p.contentHtml.match(sourceUrlRegex);
    return {
      slug: p.slug,
      title: p.title,
      publishedAt: p.publishedAt,
      sourceUrl: match ? match[1] : null,
    };
  });

  console.log(`Total existing baltic-reporter posts: ${posts.length}`);
  console.log(JSON.stringify(results, null, 2));
  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
