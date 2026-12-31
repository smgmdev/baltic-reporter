// Download remaining Wikimedia feature images via the thumb server (which is
// less aggressively rate-limited than the original upload host) and serve them
// locally from public/article-images/.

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

function uploadToThumb(uploadUrl, width = 330) {
  const pathname = new URL(uploadUrl).pathname; // /wikipedia/commons/1/18/Filename.jpg
  const parts = pathname.split("/").filter(Boolean);
  // parts: ['wikipedia','commons','1','18','Filename.jpg']
  const hash1 = parts[2];
  const hash2 = parts[3];
  const filename = parts[4];
  const isSvg = filename.toLowerCase().endsWith(".svg");
  const thumbFilename = isSvg ? `${filename}.png` : filename;
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/${hash1}/${hash2}/${filename}/${width}px-${thumbFilename}`;
}

async function fetchWithRetry(url, retries = 5, baseDelay = 2000) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      headers: { "User-Agent": "BalticReporter/1.0 (local thumb download)" },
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

function extFromFilename(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".jpeg") return ".jpg";
  if (ext === ".png" || ext === ".jpg" || ext === ".webp") return ext;
  return ".jpg";
}

async function main() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter", image: { startsWith: "https://upload.wikimedia.org/" } },
    select: { id: true, slug: true, image: true },
  });

  console.log(`Found ${posts.length} remote Wikimedia images to mirror.\n`);

  for (const post of posts) {
    const thumbUrl = uploadToThumb(post.image, 330);
    const pathname = new URL(post.image).pathname;
    const filename = pathname.split("/").pop();
    const ext = extFromFilename(filename);
    const localName = `${post.slug}${ext}`;
    const localPath = path.join(IMAGES_DIR, localName);
    const localUrl = `/article-images/${localName}`;

    try {
      const res = await fetchWithRetry(thumbUrl);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(localPath, buffer);

      await prisma.post.update({
        where: { id: post.id },
        data: { image: localUrl },
      });

      console.log(`Downloaded ${post.slug} -> ${localUrl} (${buffer.length} bytes)`);
    } catch (err) {
      console.log(`FAILED ${post.slug}: ${err.message}`);
    }
    await sleep(2000);
  }

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
