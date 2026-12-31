require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
});

const DUP_IMAGES = [
  "https://media.baltictimes.com/media/photos/168951_1555178846af326ec94200_big.jpg",
  "https://media.baltictimes.com/media/photos/169152_16344334976b0ee646d668c_big.jpg",
  "https://media.baltictimes.com/media/photos/169296_5342330686b23e9d556cee_big.jpg",
  "https://media.baltictimes.com/media/photos/169156_2062262526b103c9b5c994_big.jpg",
];

(async () => {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter", image: { in: DUP_IMAGES } },
    select: { slug: true, title: true, image: true, contentHtml: true },
  });
  for (const p of posts) {
    const m = p.contentHtml.match(
      /href="(https?:\/\/www\.baltictimes\.com\/[^"]+)"/
    );
    console.log(p.slug, "|", p.image, "|", m ? m[1] : "NO SOURCE");
  }
  await prisma.$disconnect();
})();
