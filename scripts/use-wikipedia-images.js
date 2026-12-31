// Replace placeholder SVGs for Baltic Times articles that had no dedicated photo
// with relevant Wikimedia Commons images fetched via Wikipedia summaries.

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

// Map each slug to one or more Wikipedia search queries to try.
const SEARCH_QUERIES = {
  "tallinn-mayor-to-proclaim-christmas-peace-from-town-hall": ["Tallinn Town Hall"],
  "university-of-tartu-tenders-first-phase-of-new-maarjavalja-research-complex": ["University of Tartu", "Tartu"],
  "baltic-sea-nations-urge-russia-to-halt-hostile-maritime-activities": ["Baltic Sea"],
  "estonian-prime-minister-heads-to-brussels-for-european-council-summit": ["Kristen Michal", "Estonian Prime Minister", "European Council"],
  "finnish-national-detained-in-tallinn-on-migrant-smuggling-suspicion": ["Port of Tallinn", "Tallinn", "Estonia"],
  "third-of-latvians-expect-finances-to-improve-in-2027-survey-finds": ["Riga Latvia", "Riga old town", "Latvia"],
  "latvian-public-media-drops-vienna-philharmonic-new-years-concert-over-russian-conductor": ["Vienna Philharmonic", "Vienna New Year Concert"],
  "eu-top-court-upholds-sanctions-against-petr-aven-and-mikhail-fridman": ["European Court of Justice", "Court of Justice of the European Union"],
  "meps-demand-fivb-bar-russian-volleyball-teams-from-international-play": ["Volleyball", "European Parliament"],
  "latvian-security-guard-jailed-for-spying-for-russia": ["Latvia", "Riga", "State Security Service Latvia"],
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithRetry(url, options = {}, retries = 3, baseDelay = 1000) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      ...options,
      headers: { "User-Agent": "BalticReporter/1.0 (local image fix)", ...(options.headers || {}) },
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

async function fetchJson(url) {
  await sleep(700);
  const res = await fetchWithRetry(url);
  return res.json();
}

async function findWikipediaImage(queries) {
  for (const query of queries) {
    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&format=json&origin=*`;
      const search = await fetchJson(searchUrl);
      const results = search?.query?.search ?? [];

      for (const result of results.slice(0, 3)) {
        const title = result.title;
        const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          title.replace(/ /g, "_")
        )}`;
        try {
          const summary = await fetchJson(summaryUrl);
          const thumb = summary?.thumbnail?.source;
          if (!thumb) continue;
          const original = thumbToOriginal(thumb);
          if (!original) continue;
          if (original.toLowerCase().endsWith(".svg")) continue;
          const head = await fetchWithRetry(original, { method: "HEAD" });
          if (!head.ok) continue;
          return { url: original, title };
        } catch {
          continue;
        }
      }
    } catch (err) {
      console.log(`  Query "${query}" failed: ${err.message}`);
    }
  }
  return null;
}

function thumbToOriginal(thumbUrl) {
  const m = thumbUrl.match(
    /^(?:https?:)?\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([^/]+)\/([^/]+)\/([^/]+)\/\d+px-[^/]+/
  );
  if (!m) return null;
  return `https://upload.wikimedia.org/wikipedia/commons/${m[1]}/${m[2]}/${m[3]}`;
}

async function main() {
  const posts = await prisma.post.findMany({
    where: { brand: "baltic-reporter", image: { startsWith: "/article-images/" } },
    select: { id: true, slug: true, title: true, image: true },
  });

  console.log(`Found ${posts.length} posts with placeholder SVGs.\n`);
  let updated = 0;

  for (const post of posts) {
    const queries = SEARCH_QUERIES[post.slug];
    if (!queries || queries.length === 0) {
      console.log(`No query mapped for ${post.slug}; skipping.`);
      continue;
    }

    console.log(`Finding image for ${post.slug}...`);
    const found = await findWikipediaImage(queries);
    if (!found) {
      console.log(`  No Wikimedia image found; keeping placeholder.\n`);
      continue;
    }

    await prisma.post.update({
      where: { id: post.id },
      data: {
        image: found.url,
        imageCredit: `Image: Wikimedia Commons (${found.title})`,
      },
    });

    const placeholderPath = path.join(IMAGES_DIR, path.basename(post.image));
    if (fs.existsSync(placeholderPath)) {
      fs.unlinkSync(placeholderPath);
    }

    console.log(`  Updated: ${found.url}\n`);
    updated++;
  }

  console.log(`Updated ${updated} posts with Wikimedia images.`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
