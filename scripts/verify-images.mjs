import { PrismaClient } from '@prisma/client';
import { existsSync } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  const posts = await prisma.post.findMany({
    where: { brand: 'baltic-reporter' },
    select: { slug: true, image: true, imageCredit: true },
  });

  const counts = {};
  for (const p of posts) counts[p.image] = (counts[p.image] || 0) + 1;
  const duplicates = Object.entries(counts).filter(([url, c]) => c > 1);

  const uploadWiki = posts.filter(p => p.image.includes('upload.wikimedia.org'));
  const remote = posts.filter(p => p.image.startsWith('http://') || p.image.startsWith('https://'));
  const missing = posts.filter(p => {
    if (!p.image.startsWith('/article-images/')) return false;
    return !existsSync(path.join('public', p.image));
  });

  console.log(`Total posts: ${posts.length}`);
  console.log(`Unique images: ${Object.keys(counts).length}`);
  console.log(`Duplicates: ${duplicates.length}`);
  if (duplicates.length) for (const [url, c] of duplicates) console.log(`  ${c}x ${url}`);
  console.log(`Posts with upload.wikimedia.org: ${uploadWiki.length}`);
  if (uploadWiki.length) for (const p of uploadWiki) console.log(`  ${p.slug}: ${p.image}`);
  console.log(`Remote images (any http): ${remote.length}`);
  for (const p of remote) console.log(`  ${p.slug}: ${p.image}`);
  console.log(`Missing local files: ${missing.length}`);
  if (missing.length) for (const p of missing) console.log(`  ${p.slug}: ${p.image}`);

  const byCredit = {};
  for (const p of posts) {
    const credit = p.imageCredit || 'none';
    byCredit[credit] = (byCredit[credit] || 0) + 1;
  }
  console.log('\nImage credits:');
  for (const [credit, c] of Object.entries(byCredit).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${c} ${credit}`);
  }

  await prisma.$disconnect();
}

main().catch(async e => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
