/**
 * Contact / advertise form endpoint. Emails the submission via Resend.
 * Server-only — the Resend API key never reaches the browser.
 * POST { name, email, purpose, message } → { ok: true } | { error: string }
 *
 * Env:
 *   RESEND_API_KEY      (shared with the newsletter route)
 *   CONTACT_TO_EMAIL    where submissions are delivered
 *   CONTACT_FROM_EMAIL  verified sender (defaults to Resend's test sender)
 */
import { siteConfig } from "@/lib/site";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL;
const CONTACT_FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Union of every page's purpose/reason list — the Advertise, Help, and
// Submit a Tip pages all post to this single endpoint with a different
// ContactForm `purposes` prop.
const PURPOSES = [
  "Press Release",
  "Editorial Stories",
  "Banners and Ads",
  "Found error in article?",
  "Report a technical problem",
  "Contact us",
  "News Tip",
  "Story Idea",
  "Documents or Evidence",
  "Encrypted Submission",
];

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    // fall through to validation
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  // Every field is required.
  if (!name || !email || !purpose || !message) {
    return Response.json({ error: "All fields are required." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!PURPOSES.includes(purpose)) {
    return Response.json({ error: "Invalid purpose." }, { status: 400 });
  }

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("[contact] RESEND_API_KEY / CONTACT_TO_EMAIL not set");
    return Response.json(
      { error: "Contact form is temporarily unavailable." },
      { status: 500 },
    );
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL,
      to: [CONTACT_TO_EMAIL],
      reply_to: email,
      subject: `[${siteConfig.name}] [Advertise] ${purpose} — ${name}`,
      html: `
        <h2>New contact form submission</h2>
        <p><strong>Submitted via:</strong> ${esc(siteConfig.name)} (<a href="${esc(siteConfig.url)}">${esc(siteConfig.url)}</a>)</p>
        <p><strong>Purpose:</strong> ${esc(purpose)}</p>
        <p><strong>Name:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        <p><strong>Message:</strong></p>
        <p>${esc(message).replace(/\n/g, "<br>")}</p>
      `,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[contact] Resend error", res.status, detail);
    return Response.json(
      { error: "Could not send your message. Please try again later." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
