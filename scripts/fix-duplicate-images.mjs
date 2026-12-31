import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const FALLBACKS = new Set([
  'https://media.baltictimes.com/media/photos/169296_5342330686b23e9d556cee_big.jpg',
  'https://media.baltictimes.com/media/photos/168951_1555178846af326ec94200_big.jpg',
  'https://media.baltictimes.com/media/photos/169152_16344334976b0ee646d668c_big.jpg',
  'https://media.baltictimes.com/media/photos/169156_2062262526b103c9b5c994_big.jpg',
]);

const OUT_DIR = path.resolve('public/article-images');
const REQUEST_DELAY_MS = 1500;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function fetchWithRetry(url, options = {}, retries = 3) {
  let lastErr;
  let backoff = 2000;
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeout);
      if (res.status === 429) {
        lastErr = new Error(`Rate limited (429) on ${url}`);
        const wait = backoff + Math.random() * 1000;
        console.log(`  429 on ${url}, waiting ${Math.round(wait)}ms`);
        await sleep(wait);
        backoff *= 2;
        continue;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (i < retries) {
        const wait = backoff + Math.random() * 1000;
        console.log(`  fetch error (${err.message}) for ${url}, retry ${i + 1}/${retries} after ${Math.round(wait)}ms`);
        await sleep(wait);
        backoff *= 2;
      }
    }
  }
  throw lastErr;
}

function extractBalticTimesSourceUrls(contentHtml) {
  const matches = [...contentHtml.matchAll(/href="(https:\/\/www\.baltictimes\.com\/[^"]+)"/g)];
  return [...new Set(matches.map(m => m[1]))];
}

async function getBalticTimesImages(sourceUrl) {
  await sleep(REQUEST_DELAY_MS);
  const res = await fetchWithRetry(sourceUrl, { headers: { 'User-Agent': 'baltic-reporter-image-bot/1.0' } });
  const html = await res.text();
  const images = [...html.matchAll(/(https:\/\/media\.baltictimes\.com\/media\/photos\/[^"'\s]+_big\.jpg)/g)].map(m => m[1]);
  return [...new Set(images)];
}

function extensionFromUrl(url) {
  const pathname = new URL(url).pathname;
  const ext = path.extname(pathname).toLowerCase();
  if (ext === '.jpeg') return '.jpg';
  if (['.jpg', '.png', '.webp', '.gif'].includes(ext)) return ext;
  return '.jpg';
}

async function downloadImage(url, destPath, fallbackExt = '.jpg') {
  await sleep(REQUEST_DELAY_MS);
  const res = await fetchWithRetry(url);
  const contentType = res.headers.get('content-type') || '';
  let ext = fallbackExt;
  if (contentType.includes('image/png')) ext = '.png';
  else if (contentType.includes('image/webp')) ext = '.webp';
  else if (contentType.includes('image/gif')) ext = '.gif';
  else if (contentType.includes('image/jpeg')) ext = '.jpg';
  const finalPath = destPath.replace(/\.[^.]+$/, ext);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 100) throw new Error('Image too small');
  await writeFile(finalPath, buf);
  return { path: finalPath, ext };
}

function uploadToThumbUrl(uploadUrl, width = 330) {
  const u = new URL(uploadUrl);
  const m = u.pathname.match(/\/wikipedia\/commons\/([^\/]+)\/([^\/]+)\/([^\/]+)$/);
  if (!m) return null;
  const [, h1, h2, filename] = m;
  const isSvg = filename.toLowerCase().endsWith('.svg');
  const thumbFile = isSvg ? `${width}px-${filename}.png` : `${width}px-${filename}`;
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/${h1}/${h2}/${filename}/${thumbFile}`;
}

async function thumbExists(thumbUrl) {
  try {
    await sleep(REQUEST_DELAY_MS);
    const res = await fetch(thumbUrl, { method: 'HEAD', headers: { 'User-Agent': 'baltic-reporter-image-bot/1.0' } });
    return res.ok;
  } catch {
    return false;
  }
}

async function findBestThumbUrl(uploadUrl) {
  for (const w of [330, 640, 800]) {
    const thumb = uploadToThumbUrl(uploadUrl, w);
    if (thumb && await thumbExists(thumb)) return thumb;
  }
  return null;
}

async function searchWikimediaImages(query, limit = 5) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(query)}&srlimit=${limit}&format=json&origin=*`;
  await sleep(REQUEST_DELAY_MS);
  const res = await fetchWithRetry(url);
  const data = await res.json();
  return data?.query?.search?.map(s => s.title) || [];
}

async function getWikimediaFileInfo(fileTitle) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json&origin=*`;
  await sleep(REQUEST_DELAY_MS);
  const res = await fetchWithRetry(url);
  const data = await res.json();
  const pages = data?.query?.pages;
  for (const pid of Object.keys(pages)) {
    const p = pages[pid];
    if (p.missing) continue;
    const info = p.imageinfo?.[0];
    if (info?.url) return info;
  }
  return null;
}

async function findWikimediaImage(queries, usedUrls) {
  for (const query of queries) {
    if (!query) continue;
    console.log(`  Wikimedia search: "${query}"`);
    const titles = await searchWikimediaImages(query, 5);
    for (const title of titles) {
      const info = await getWikimediaFileInfo(title);
      if (!info) continue;
      const mime = info.mime || '';
      if (!mime.startsWith('image/')) continue;
      if (mime === 'image/svg+xml') {
        // accept SVG as last resort but prefer raster; still try
      }
      const thumb = await findBestThumbUrl(info.url);
      if (!thumb) continue;
      if (usedUrls.has(thumb) || usedUrls.has(info.url)) continue;
      const creditTitle = title.replace(/^File:/, '').replace(/_/g, ' ');
      return { url: thumb, sourceUrl: info.url, credit: `Image: Wikimedia Commons (${creditTitle})` };
    }
  }
  return null;
}

async function getPicsumImage(slug) {
  const url = `https://picsum.photos/seed/${encodeURIComponent(slug)}/800/450`;
  return { url, credit: 'Image: Picsum' };
}

function makeQueries(post) {
  const title = post.title.replace(/\b20\d{2}\b/g, '').trim();
  const tags = post.tags || [];
  const queries = [];
  queries.push(title);
  if (tags.length >= 2) queries.push(`${tags[0]} ${tags[1]}`);
  else if (tags.length === 1) queries.push(tags[0]);
  if (tags.length > 0 && post.category) queries.push(`${post.category} ${tags[0]}`);
  if (tags.length > 0) queries.push(tags.slice(0, 2).join(' '));
  return [...new Set(queries.filter(q => q.length > 1))].slice(0, 4);
}

async function processPost(post, usedUrls) {
  console.log(`\nProcessing ${post.slug}`);
  const basePath = path.join(OUT_DIR, post.slug);

  // 1. Try Baltic Times article page
  const sourceUrls = extractBalticTimesSourceUrls(post.contentHtml);
  if (sourceUrls.length > 0) {
    for (const sourceUrl of sourceUrls) {
      try {
        console.log(`  Fetching Baltic Times: ${sourceUrl}`);
        const images = await getBalticTimesImages(sourceUrl);
        const usable = images.find(img => !FALLBACKS.has(img) && !usedUrls.has(img));
        if (usable) {
          console.log(`  Found Baltic Times image: ${usable}`);
          const ext = extensionFromUrl(usable);
          const { path: finalPath } = await downloadImage(usable, `${basePath}${ext}`, ext);
          const localPath = '/article-images/' + path.basename(finalPath);
          usedUrls.add(usable);
          return { slug: post.slug, localPath, credit: 'Image: The Baltic Times', source: 'baltic-times' };
        }
      } catch (err) {
        console.log(`  Baltic Times error: ${err.message}`);
      }
    }
  }

  // 2. Try Wikimedia Commons
  const queries = makeQueries(post);
  console.log(`  Wikimedia queries: ${queries.join(' | ')}`);
  try {
    const wm = await findWikimediaImage(queries, usedUrls);
    if (wm) {
      console.log(`  Found Wikimedia image: ${wm.url}`);
      const ext = extensionFromUrl(wm.url) || '.jpg';
      const { path: finalPath } = await downloadImage(wm.url, `${basePath}${ext}`, ext);
      const localPath = '/article-images/' + path.basename(finalPath);
      usedUrls.add(wm.url);
      return { slug: post.slug, localPath, credit: wm.credit, source: 'wikimedia' };
    }
  } catch (err) {
    console.log(`  Wikimedia error: ${err.message}`);
  }

  // 3. Picsum placeholder
  console.log(`  Falling back to Picsum`);
  const picsum = await getPicsumImage(post.slug);
  const { path: finalPath } = await downloadImage(picsum.url, `${basePath}.jpg`, '.jpg');
  const localPath = '/article-images/' + path.basename(finalPath);
  usedUrls.add(picsum.url);
  return { slug: post.slug, localPath, credit: picsum.credit, source: 'picsum' };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const allPosts = await prisma.post.findMany({
    where: { brand: 'baltic-reporter' },
    select: { id: true, slug: true, title: true, category: true, tags: true, image: true, contentHtml: true },
    orderBy: { publishedAt: 'desc' },
  });

  console.log(`Total baltic-reporter posts: ${allPosts.length}`);

  const imageCounts = {};
  for (const p of allPosts) imageCounts[p.image] = (imageCounts[p.image] || 0) + 1;
  const dupPosts = allPosts.filter(p => imageCounts[p.image] > 1 || FALLBACKS.has(p.image));
  console.log(`Duplicate/fallback posts to fix: ${dupPosts.length}`);

  const usedUrls = new Set(allPosts.map(p => p.image));
  const results = [];
  const sources = { 'baltic-times': 0, wikimedia: 0, picsum: 0 };
  const failures = [];

  for (const post of dupPosts) {
    try {
      const result = await processPost(post, usedUrls);
      await prisma.post.update({
        where: { id: post.id },
        data: { image: result.localPath, imageCredit: result.credit },
      });
      results.push({ ...result, ok: true });
      sources[result.source]++;
      console.log(`  -> ${result.localPath} (${result.source})`);
    } catch (err) {
      console.error(`  FAILED ${post.slug}: ${err.message}`);
      failures.push({ slug: post.slug, error: err.message });
    }
  }

  console.log('\n--- Summary ---');
  console.log(`Fixed: ${results.length}`);
  console.log(`Sources:`, sources);
  if (failures.length) console.log(`Failures (${failures.length}):`, failures);

  await prisma.$disconnect();
}

main().catch(async e => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
