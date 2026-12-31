// Fix Baltic Times feature images by re-fetching each original article page.
// Run: node scripts/fix-baltictimes-images.js

require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { PrismaClient } = require("@prisma/client");

const databaseUrl = process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Error: No DATABASE_URL or DATABASE_WRITE_URL.");
  process.exit(1);
}

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function extractSourceUrl(contentHtml) {
  const m = contentHtml.match(
    /href="(https?:\/\/www\.baltictimes\.com\/[^"]+)"/
  );
  return m ? m[1] : null;
}

function extractImageUrl(html, pageUrl) {
  // Prefer Open Graph image.
  const ogMatch = html.match(
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
  );
  if (ogMatch) return ogMatch[1];

  // Fallback: first high-res photo in article body.
  const photoMatch = html.match(
    /https?:\/\/media\.baltictimes\.com\/media\/photos\/[^"'\s<>]+_big\.jpg/
  );
  if (photoMatch) return photoMatch[0];

  return null;
}

async function fixPost(post) {
  const sourceUrl = extractSourceUrl(post.contentHtml);
  if (!sourceUrl) {
    console.log(`No source URL found for ${post.slug}; skipping.`);
    return false;
  }

  try {
    const html = await fetchHtml(sourceUrl);
    const imageUrl = extractImageUrl(html, sourceUrl);
    if (!imageUrl) {
      console.log(`No image found on ${sourceUrl}; skipping.`);
      return false;
    }

    if (imageUrl === post.image) {
      console.log(`Image already correct for ${post.slug}`);
      return true;
    }

    await prisma.post.update({
      where: { id: post.id },
      data: { image: imageUrl },
    });
    console.log(`Updated ${post.slug}: ${imageUrl}`);
    return true;
  } catch (err) {
    console.error(`Failed ${post.slug}: ${err.message}`);
    return false;
  }
}

(async () => {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter" },
  });
  console.log(`Found ${posts.length} baltic-reporter posts\n`);

  for (const post of posts) {
    await fixPost(post);
  }

  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
