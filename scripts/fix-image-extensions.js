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

function extFromMime(mime) {
  switch (mime) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/gif":
      return ".gif";
    case "image/avif":
      return ".avif";
    default:
      return null;
  }
}

async function main() {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter", image: { startsWith: "/article-images/" } },
    select: { id: true, slug: true, image: true },
  });

  const { execSync } = require("child_process");

  for (const post of posts) {
    const filename = path.basename(post.image);
    const filepath = path.join(IMAGES_DIR, filename);
    if (!fs.existsSync(filepath)) {
      console.log(`MISSING FILE: ${post.slug} -> ${post.image}`);
      continue;
    }
    const size = fs.statSync(filepath).size;
    if (size === 0) {
      console.log(`EMPTY FILE: ${post.slug} -> ${post.image}`);
      continue;
    }
    const mime = execSync(`file -b --mime-type "${filepath}"`, { encoding: "utf8" }).trim();
    const correctExt = extFromMime(mime);
    const currentExt = path.extname(filename);
    if (correctExt && correctExt !== currentExt) {
      const newFilename = `${path.parse(filename).name}${correctExt}`;
      const newFilepath = path.join(IMAGES_DIR, newFilename);
      const newUrl = `/article-images/${newFilename}`;
      fs.renameSync(filepath, newFilepath);
      await prisma.post.update({ where: { id: post.id }, data: { image: newUrl } });
      console.log(`RENAMED ${post.slug}: ${filename} -> ${newFilename}`);
    }
  }

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
