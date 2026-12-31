require("fs")
  .readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_WRITE_URL || process.env.DATABASE_URL } },
});

(async () => {
  const remote = await prisma.post.count({
    where: { brand: "baltic-reporter", image: { startsWith: "http" } },
  });
  const local = await prisma.post.count({
    where: { brand: "baltic-reporter", image: { startsWith: "/article-images/" } },
  });
  console.log(`Remote images: ${remote}`);
  console.log(`Local images:  ${local}`);
  console.log(`Total:         ${remote + local}`);
  await prisma.$disconnect();
})();
