// Upload a local image to the shared Supabase Storage bucket and print its
// public URL. Feature images MUST live here (not public/images) so they are
// available the instant a DB article is published, with no Vercel deploy gap.
//
// Usage: node scripts/upload-image.js <local-file> [dest-name]
const fs = require("fs");

// Storage creds live in the Publish Portal env (service role key + bucket).
fs.readFileSync("/Users/ai/publish-portal/.env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });

const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = process.env.SUPABASE_IMAGE_BUCKET || "article-images";

const contentType = (name) => {
  const e = name.toLowerCase().split(".").pop();
  return (
    { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" }[e] ||
    "application/octet-stream"
  );
};

async function uploadImage(localPath, destName) {
  const name = destName || localPath.split("/").pop();
  const supabase = createClient(SUPABASE_URL, KEY, {
    auth: { persistSession: false },
  });
  const body = fs.readFileSync(localPath);
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(name, body, { contentType: contentType(name), upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(name);
  return data.publicUrl;
}

module.exports = { uploadImage };

if (require.main === module) {
  const [localPath, destName] = process.argv.slice(2);
  if (!localPath) {
    console.error("Usage: node scripts/upload-image.js <local-file> [dest-name]");
    process.exit(1);
  }
  uploadImage(localPath, destName)
    .then((url) => console.log(url))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
