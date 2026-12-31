// Replace duplicated fallback feature images with unique placeholders.
// For Baltic Times articles that have no dedicated photo, we generate a local
// SVG card so every article has a distinct image.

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

const databaseUrl = process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Error: No DATABASE_URL or DATABASE_WRITE_URL.");
  process.exit(1);
}

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });

const IMAGES_DIR = path.join(__dirname, "..", "public", "article-images");

const CATEGORY_COLORS = {
  politics: "#1e3a8a",
  economy: "#14532d",
  business: "#7c2d12",
  society: "#831843",
  culture: "#581c87",
  estonia: "#0e7490",
  latvia: "#be123c",
  lithuania: "#15803d",
  "russia-neighbours": "#4338ca",
  "eu-nato": "#0369a1",
  energy: "#a16207",
  tech: "#334155",
  defence: "#3f6212",
  migration: "#854d0e",
  environment: "#166534",
  health: "#0f766e",
  education: "#1d4ed8",
  travel: "#0f766e",
  various: "#475569",
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function wrapText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > maxChars) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + " " + w).trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines.slice(0, 5);
}

function generatePlaceholderSvg({ title, category, slug }) {
  const bg = CATEGORY_COLORS[category] || "#1e4d43";
  const { r, g, b } = hexToRgb(bg);
  const lines = wrapText(title, 28);
  const lineHeight = 44;
  const startY = 260 - ((lines.length - 1) * lineHeight) / 2;
  const categoryLabel = (category || "news").toUpperCase().replace(/-/g, " ");
  const tspans = lines
    .map(
      (line, i) =>
        `<tspan x="400" y="${startY + i * lineHeight}" font-weight="700">${escapeXml(line)}</tspan>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="g-${slug}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgb(${r},${g},${b})"/>
      <stop offset="100%" stop-color="rgb(${Math.max(0, r - 60)},${Math.max(0, g - 60)},${Math.max(0, b - 60)})"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#g-${slug})"/>
  <rect x="40" y="40" width="720" height="370" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
  <text x="400" y="120" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="rgba(255,255,255,0.7)" letter-spacing="3">${categoryLabel}</text>
  <text x="400" y="${startY}" text-anchor="middle" font-family="Georgia, serif" font-size="38" fill="#ffffff" line-height="1.2">${tspans}</text>
  <text x="400" y="400" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="rgba(255,255,255,0.5)" letter-spacing="1">BALTIC REPORTER</text>
</svg>`;
}

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function main() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  // Find images used by more than one baltic-reporter post.
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter" },
    select: { id: true, slug: true, title: true, category: true, image: true },
  });

  const byImage = new Map();
  for (const p of posts) {
    const list = byImage.get(p.image) || [];
    list.push(p);
    byImage.set(p.image, list);
  }

  let updated = 0;

  for (const [imageUrl, list] of byImage.entries()) {
    if (list.length < 2) continue;
    console.log(`\nDuplicate image used ${list.length} times: ${imageUrl}`);

    for (const post of list) {
      const filename = `${post.slug}.svg`;
      const filepath = path.join(IMAGES_DIR, filename);
      const relativeUrl = `/article-images/${filename}`;

      const svg = generatePlaceholderSvg(post);
      fs.writeFileSync(filepath, svg);

      await prisma.post.update({
        where: { id: post.id },
        data: { image: relativeUrl },
      });

      console.log(`  -> ${post.slug}: ${relativeUrl}`);
      updated++;
    }
  }

  console.log(`\nUpdated ${updated} posts with unique placeholder images.`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
