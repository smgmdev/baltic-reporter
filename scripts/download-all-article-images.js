// Download every remote feature image for baltic-reporter articles so the site
// does not depend on external hosts staying online.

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
    if ([".png", ".svg", ".jpg", ".webp", ".gif", ".avif"].includes(ext)) return ext;
  } catch {}
  return ".jpg";
}

async function main() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  const posts = await prisma.post.findMany({
    where: {
      brand: "baltic-reporter",
      image: { startsWith: "http" },
    },
    select: { id: true, slug: true, image: true },
  });

  console.log(`Found ${posts.length} remote images to download.\n`);

  let downloaded = 0;
  let failed = 0;

  for (const post of posts) {
    const ext = extFromUrl(post.image);
    const filename = `${post.slug}${ext}`;
    const filepath = path.join(IMAGES_DIR, filename);
    const localUrl = `/article-images/${filename}`;

    // Skip if already stored locally.
    if (fs.existsSync(filepath)) {
      if (post.image !== localUrl) {
        await prisma.post.update({
          where: { id: post.id },
          data: { image: localUrl },
        });
        console.log(`Already local, updated DB ${post.slug} -> ${localUrl}`);
      } else {
        console.log(`Already local ${localUrl}`);
      }
      continue;
    }

    try {
      const res = await fetchWithRetry(post.image);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(filepath, buffer);

      await prisma.post.update({
        where: { id: post.id },
        data: { image: localUrl },
      });

      console.log(`Downloaded ${post.slug} -> ${localUrl} (${buffer.length} bytes)`);
      downloaded++;
    } catch (err) {
      console.log(`FAILED ${post.slug}: ${err.message}`);
      failed++;
    }
    await sleep(800);
  }

  console.log(`\nDone: ${downloaded} downloaded, ${failed} failed.`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
