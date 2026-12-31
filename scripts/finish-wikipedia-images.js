// Finish the remaining placeholder SVGs using Wikipedia summaries with gentle delays.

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

const MAP = {
  "third-of-latvians-expect-finances-to-improve-in-2027-survey-finds": "Riga",
  "latvian-public-media-drops-vienna-philharmonic-new-years-concert-over-russian-conductor": "Vienna Philharmonic",
  "eu-top-court-upholds-sanctions-against-petr-aven-and-mikhail-fridman": "European Court of Justice",
  "estonian-prime-minister-heads-to-brussels-for-european-council-summit": "European Council",
  "latvian-security-guard-jailed-for-spying-for-russia": "Riga",
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function thumbToOriginal(thumbUrl) {
  const m = thumbUrl.match(
    /^(?:https?:)?\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([^/]+)\/([^/]+)\/([^/]+)\/\d+px-[^/]+/
  );
  if (!m) return null;
  return `https://upload.wikimedia.org/wikipedia/commons/${m[1]}/${m[2]}/${m[3]}`;
}

async function main() {
  for (const [slug, title] of Object.entries(MAP)) {
    await sleep(3500);
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      title.replace(/ /g, "_")
    )}`;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "BalticReporter/1.0 (local image fix)" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const thumb = data?.thumbnail?.source;
      if (!thumb) {
        console.log(`${slug}: no thumbnail for ${title}`);
        continue;
      }
      const original = thumbToOriginal(thumb);
      if (!original || original.toLowerCase().endsWith(".svg")) {
        console.log(`${slug}: unsuitable thumbnail for ${title}`);
        continue;
      }

      const post = await prisma.post.findUnique({ where: { slug } });
      if (!post) {
        console.log(`${slug}: post not found`);
        continue;
      }

      await prisma.post.update({
        where: { id: post.id },
        data: { image: original, imageCredit: `Image: Wikimedia Commons (${title})` },
      });

      const placeholderPath = path.join(IMAGES_DIR, path.basename(post.image));
      if (fs.existsSync(placeholderPath)) fs.unlinkSync(placeholderPath);

      console.log(`${slug}: ${original}`);
    } catch (err) {
      console.log(`${slug}: failed - ${err.message}`);
    }
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
