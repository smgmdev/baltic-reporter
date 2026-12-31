const fs = require("fs");
const path = require("path");

const BASE = "https://www.baltictimes.com";
const EXISTING_FILE = path.join(__dirname, "existing-baltic-reporter.json");
const OUTPUT_FILE = path.join(__dirname, "baltic-times-candidates-raw-20.json");

const existingRaw = fs.readFileSync(EXISTING_FILE, "utf8");
const existing = JSON.parse(existingRaw.replace(/^Total existing baltic-reporter posts: \d+\n/, ""));
const existingUrls = new Set(existing.map((p) => p.sourceUrl).filter(Boolean));
const existingSlugs = new Set(existing.map((p) => p.slug));

const skipPathnamePatterns = [
  "advertise",
  "classifieds",
  "cookies_policy",
  "privacy",
  "subscribe",
  "login",
  "archive",
  "search",
  "rss",
  "about",
  "contact",
  "authors",
  "tag",
  "category",
  "section",
  "media",
  "photos",
  "video",
  "ajax",
  "comments",
  "print",
  "wp-content",
  "wp-includes",
  "feed",
  "assets",
  "favicon.ico",
  "second_annual_evening_gala_dinner",
  "tbtmag",
  "password_reminder",
  "merry_christmas",
  "news_estonia",
  "news_latvia",
  "news_lithuania",
  "news_business",
  "news_outlook",
  "news_opinion",
  "news_outabout",
  "news_eu",
];

function isArticleUrl(url) {
  let u;
  try {
    u = new URL(url, BASE);
  } catch {
    return false;
  }
  if (u.origin !== BASE) return false;
  const pathname = u.pathname.toLowerCase();
  if (pathname === "/") return false;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length !== 1) return false;
  const slug = segments[0];
  if (skipPathnamePatterns.some((p) => slug.includes(p))) return false;
  if (/\.(css|js|png|jpg|jpeg|gif|svg|pdf|xml|ico)$/i.test(slug)) return false;
  return true;
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; Bot/1.0; +https://baltic-reporter.local)",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function extractArticleUrls(html) {
  const urls = new Set();
  const regex = /href="([^"]+)"/g;
  let m;
  while ((m = regex.exec(html))) {
    const raw = m[1].replace(/#.*$/, "").replace(/\?.*$/, "");
    if (isArticleUrl(raw)) {
      const u = new URL(raw, BASE);
      urls.add(u.toString());
    }
  }
  return [...urls];
}

function extractTitle(html) {
  const og = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]*)"/i);
  if (og) return og[1].trim();
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (title) return title[1].replace(/ - The Baltic Times$/i, "").trim();
  return "";
}

function extractOgImage(html) {
  const m = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]*)"/i);
  return m ? m[1].trim() : null;
}

function extractBigImage(html) {
  const regex = /https:\/\/media\.baltictimes\.com\/media\/photos\/[a-zA-Z0-9_]+_big\.jpg/g;
  const matches = html.match(regex);
  return matches ? matches[0] : null;
}

function extractImage(html) {
  return extractOgImage(html) || extractBigImage(html);
}

function extractDate(html) {
  const m = html.match(/<meta[^>]+property="article:published_time"[^>]+content="([^"]*)"/i);
  if (m) return m[1].trim();
  const m2 = html.match(/datetime="([^"]+)"[^>]*>\s*([^<]*)<\/time>/i);
  if (m2) return m2[1].trim();
  const m3 = html.match(/(\d{4}-\d{2}-\d{2})/);
  return m3 ? m3[1] : null;
}

function extractBody(html) {
  const start = html.indexOf('<article');
  const end = html.indexOf('</article>', start);
  if (start !== -1 && end !== -1) {
    return html.slice(start, end + 10);
  }
  const start2 = html.indexOf('<div class="content');
  const end2 = html.indexOf('</div>', start2);
  if (start2 !== -1 && end2 !== -1) {
    return html.slice(start2, end2 + 6);
  }
  return html;
}

function stripTags(html) {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const candidates = [];
  const seen = new Set(existingUrls);
  let start = 0;
  const maxStart = 500;

  while (candidates.length < 20 && start <= maxStart) {
    const url = start === 0 ? BASE : `${BASE}/search/jcms/start/${start}/`;
    console.log(`Fetching page ${start / 10 + 1}: ${url}`);
    let html;
    try {
      html = await fetchHtml(url);
    } catch (e) {
      console.error(`  Error fetching page: ${e.message}`);
      start += 10;
      continue;
    }
    const urls = extractArticleUrls(html);
    console.log(`  Found ${urls.length} article URLs`);

    for (const articleUrl of urls) {
      if (seen.has(articleUrl)) continue;
      seen.add(articleUrl);
      try {
        console.log(`  Fetching article: ${articleUrl}`);
        const articleHtml = await fetchHtml(articleUrl);
        const title = extractTitle(articleHtml);
        const image = extractImage(articleHtml);
        const publishedAt = extractDate(articleHtml);
        const body = extractBody(articleHtml);
        const text = stripTags(body);

        candidates.push({
          url: articleUrl,
          title,
          image,
          publishedAt,
          text: text.slice(0, 12000),
        });
        if (candidates.length >= 20) break;
      } catch (e) {
        console.error(`  Error fetching ${articleUrl}: ${e.message}`);
      }
    }

    start += 10;
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(candidates, null, 2));
  console.log(`\nWrote ${candidates.length} candidates to ${OUTPUT_FILE}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
