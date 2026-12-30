// Seed the database with a demo author and starter articles for Baltic Reporter.
// Run with: npm run db:seed   (or `npx prisma db seed`)
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const AUTHOR = {
  email: process.env.SEED_AUTHOR_EMAIL || "author@example.com",
  password: process.env.SEED_AUTHOR_PASSWORD || "changeme123",
  name: "Newsroom Staff",
  handle: "newsroom",
  bio: "The Baltic Reporter newsroom — covering Estonia, Latvia, Lithuania, and the wider Baltic region.",
};

const POSTS = [
  {
    slug: "estonia-leads-digital-governance-index",
    title: "Estonia Leads Regional Digital Governance Index",
    excerpt:
      "Estonia’s digital-first government model continues to set the pace for the Baltic states and beyond.",
    contentHtml:
      "<p>Estonia has once again topped the regional digital governance index, underlining its long-standing bet on digital public services.</p>\n<h2>A model for the region</h2>\n<p>From e-residency to digital tax filing, Estonian institutions have built citizen services around transparency and ease of access.</p>\n<p>Neighbouring Latvia and Lithuania are now scaling similar platforms, often adapting Tallinn’s playbook to their own administrative traditions.</p>",
    category: "estonia",
    tags: ["digital governance", "estonia", "e-government"],
    image: "/images/estonia.svg",
    imageAlt: "A stylised map of Estonia with digital icons",
    readingMinutes: 4,
    publishedAt: "2026-12-30T10:00:00.000Z",
  },
  {
    slug: "latvia-lithuania-rail-project-gains-momentum",
    title: "Latvia-Lithuania Rail Project Gains Momentum",
    excerpt:
      "A long-discussed cross-border rail upgrade promises faster freight and closer economic ties between Riga and Vilnius.",
    contentHtml:
      "<p>Officials in Latvia and Lithuania say a flagship cross-border rail project is moving from planning to procurement.</p>\n<h2>Freight first</h2>\n<p>The upgrade targets freight bottlenecks first, with passenger services expected to follow once the core line is modernised.</p>\n<p>Both governments see the line as a step toward tighter integration with the rest of the European rail network.</p>",
    category: "economy",
    tags: ["rail", "latvia", "lithuania", "infrastructure"],
    image: "/images/rail.svg",
    imageAlt: "A freight train crossing a Baltic landscape",
    readingMinutes: 5,
    publishedAt: "2026-12-30T08:00:00.000Z",
  },
  {
    slug: "baltic-defence-spending-nato-target",
    title: "Baltic Defence Spending Nears NATO Target",
    excerpt:
      "Estonia, Latvia, and Lithuania are all closing in on the alliance’s 2% of GDP defence spending goal.",
    contentHtml:
      "<p>The three Baltic states are on track to meet or exceed NATO’s 2% defence spending benchmark, driven by regional security concerns.</p>\n<h2>Modernisation push</h2>\n<p>Spending is focused on air defence, mobility, and cyber resilience, areas seen as critical for deterrence along NATO’s eastern flank.</p>",
    category: "defence",
    tags: ["defence", "nato", "security"],
    image: "/images/defence.svg",
    imageAlt: "A NATO flag alongside Baltic national flags",
    readingMinutes: 4,
    publishedAt: "2026-12-29T16:00:00.000Z",
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(AUTHOR.password, 10);
  const author = await prisma.user.upsert({
    where: { email: AUTHOR.email },
    update: { name: AUTHOR.name, bio: AUTHOR.bio },
    create: {
      email: AUTHOR.email,
      passwordHash,
      name: AUTHOR.name,
      handle: AUTHOR.handle,
      bio: AUTHOR.bio,
    },
  });

  for (const p of POSTS) {
    await prisma.post.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...p,
        publishedAt: new Date(p.publishedAt),
        authorId: author.id,
      },
    });
  }

  console.log(
    `Seeded author ${AUTHOR.email} (password: ${AUTHOR.password}) and ${POSTS.length} posts.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
