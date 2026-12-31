// Manually assign proper Wikimedia Commons images to the remaining articles.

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

const ASSIGNMENTS = {
  "latvian-public-media-drops-vienna-philharmonic-new-years-concert-over-russian-conductor": {
    url: "https://upload.wikimedia.org/wikipedia/commons/a/a4/Wien_-_Haus_des_Wiener_Musikvereins_%281%29.JPG",
    credit: "Image: Wikimedia Commons (Musikverein)",
  },
  "eu-top-court-upholds-sanctions-against-petr-aven-and-mikhail-fridman": {
    url: "https://upload.wikimedia.org/wikipedia/commons/1/17/Official_Emblem_of_the_Court_of_Justice_of_the_European_Union.svg",
    credit: "Image: Wikimedia Commons (Court of Justice of the European Union)",
  },
  "estonian-prime-minister-heads-to-brussels-for-european-council-summit": {
    url: "https://upload.wikimedia.org/wikipedia/commons/2/2e/Europa_building_February_2016_%28cropped%29.jpg",
    credit: "Image: Wikimedia Commons (Europa building)",
  },
  // Make the two Latvia-related articles use distinct images.
  "latvian-security-guard-jailed-for-spying-for-russia": {
    url: "https://upload.wikimedia.org/wikipedia/commons/1/1f/Castillo_de_Riga%2C_Letonia%2C_2012-08-07%2C_DD_04.JPG",
    credit: "Image: Wikimedia Commons (Riga Castle)",
  },
};

async function main() {
  for (const [slug, { url, credit }] of Object.entries(ASSIGNMENTS)) {
    const post = await prisma.post.findUnique({ where: { slug } });
    if (!post) {
      console.log(`${slug}: not found`);
      continue;
    }
    await prisma.post.update({
      where: { id: post.id },
      data: { image: url, imageCredit: credit },
    });
    const placeholderPath = path.join(IMAGES_DIR, path.basename(post.image));
    if (fs.existsSync(placeholderPath)) fs.unlinkSync(placeholderPath);
    console.log(`${slug}: ${url}`);
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
