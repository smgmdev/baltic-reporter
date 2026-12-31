// Download the Wikimedia feature images locally so they are not dependent on
// Wikimedia's rate limits / hotlink policies.

require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL } },
});

const IMAGES_DIR = path.join(__dirname, "..", "public", "article-images");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithRetry(url, retries = 5, baseDelay = 2000) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      headers: { "User-Agent": "BalticReporter/1.0 (local image download)" },
    });
    if (res.status === 429 && i < retries - 1) {
      const delay = baseDelay * 2 ** i;
      console.log(`  429 for ${url}, waiting ${delay}ms...`);
      await sleep(delay);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res;
  }
  throw new Error(`Retries exceeded for ${url}`);
}

function extFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    const ext = path.extname(pathname).toLowerCase();
    if (ext === ".jpeg") return ".jpg";
    if (ext === ".png" || ext === ".svg" || ext === ".jpg" || ext === ".webp")
      return ext;
  } catch {}
  return ".jpg";
}

async function main() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter", image: { startsWith: "https://upload.wikimedia.org/" } },
    select: { id: true, slug: true, image: true, imageCredit: true },
  });

  console.log(`Found ${posts.length} Wikimedia images to download.\n`);

  for (const post of posts) {
    const ext = extFromUrl(post.image);
    const filename = `${post.slug}${ext}`;
    const filepath = path.join(IMAGES_DIR, filename);
    const localUrl = `/article-images/${filename}`;

    try {
      const res = await fetchWithRetry(post.image);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(filepath, buffer);

      await prisma.post.update({
        where: { id: post.id },
        data: { image: localUrl },
      });

      console.log(`Downloaded ${post.slug} -> ${localUrl} (${buffer.length} bytes)`);
    } catch (err) {
      console.log(`FAILED ${post.slug}: ${err.message}`);
    }
    await sleep(1500);
  }

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
