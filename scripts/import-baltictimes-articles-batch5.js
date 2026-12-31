// Import rewritten Baltic Times articles (batch 5) into the shared Supabase/Prisma database.
// Run: node scripts/import-baltictimes-articles-batch5.js

require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const articles = require("./baltic-times-articles-batch5.json");

const databaseUrl = process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("Error: Neither DATABASE_WRITE_URL nor DATABASE_URL is set.");
  process.exit(1);
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

const AUTHOR = {
  email: "editorial@baltic-reporter.local",
  password: "baltic-reporter-editorial-" + Date.now(),
  name: "Baltic Reporter Editorial",
  handle: "baltic-reporter-editorial",
  bio: "Editorial coverage for Baltic Reporter, drawn from regional news sources.",
};

function readingMinutes(html) {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

(async () => {
  const passwordHash = await bcrypt.hash(AUTHOR.password, 10);
  const author = await prisma.user.upsert({
    where: { handle: AUTHOR.handle },
    update: { name: AUTHOR.name, bio: AUTHOR.bio },
    create: {
      email: AUTHOR.email,
      passwordHash,
      name: AUTHOR.name,
      handle: AUTHOR.handle,
      bio: AUTHOR.bio,
    },
  });

  let inserted = 0;
  let skipped = 0;
  const insertedSlugs = [];

  for (const a of articles) {
    const exists = await prisma.post.findUnique({ where: { slug: a.slug } });
    if (exists) {
      console.log(`Skipping existing slug: ${a.slug}`);
      skipped++;
      continue;
    }

    await prisma.post.create({
      data: {
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        contentHtml: a.contentHtml,
        category: a.category,
        categories: a.categories || [],
        tags: a.tags || [],
        image: a.image,
        imageAlt: a.imageAlt || a.title,
        imageCredit: a.imageCredit,
        readingMinutes: readingMinutes(a.contentHtml),
        brand: "baltic-reporter",
        publishedAt: new Date(a.publishedAt),
        authorId: author.id,
      },
    });
    console.log(`Inserted: ${a.slug}`);
    inserted++;
    insertedSlugs.push(a.slug);
  }

  console.log(`\nImport complete: ${inserted} inserted, ${skipped} skipped.`);
  console.log(`Author: ${author.name} (${author.handle})`);
  console.log(`Slugs:\n${insertedSlugs.join("\n")}`);
  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
