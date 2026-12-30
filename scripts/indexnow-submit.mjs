// Submit URLs to IndexNow (Bing et al). Key file must be live at https://news.mediabroker.org/<key>.txt.
// Usage: node scripts/indexnow-submit.mjs <url> [url2 ...]   (no args => whole sitemap)
import * as fs from "fs";
const HOST = "news.mediabroker.org";
const KEY = fs.readFileSync(new URL("../.indexnow-key", import.meta.url), "utf8").trim();
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
async function sitemapUrls() {
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
const urls = process.argv.slice(2).length ? process.argv.slice(2) : await sitemapUrls();
if (!urls.length) { console.error("No URLs."); process.exit(1); }
const keyCheck = await fetch(KEY_LOCATION);
const keyBody = (await keyCheck.text()).trim();
if (keyCheck.status !== 200 || keyBody !== KEY) { console.error(`Key not live at ${KEY_LOCATION} (status ${keyCheck.status}).`); process.exit(1); }
console.log(`Key file OK at ${KEY_LOCATION}`);
const res = await fetch("https://www.bing.com/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: urls }),
});
console.log(`Submitted ${urls.length} URL(s): HTTP ${res.status} ${res.statusText}`);
process.exit(res.status === 200 || res.status === 202 ? 0 : 1);
