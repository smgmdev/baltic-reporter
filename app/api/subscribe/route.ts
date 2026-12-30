/**
 * Newsletter subscribe endpoint. Adds the submitted email as a contact in a
 * Resend audience. Server-only — the Resend API key never reaches the browser.
 * POST { email } → { ok: true } | { error: string }
 */
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let email: string | undefined;
  try {
    const body = await req.json();
    email = typeof body?.email === "string" ? body.email.trim() : undefined;
  } catch {
    // fall through to validation
  }

  if (!email || !EMAIL_RE.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (!RESEND_API_KEY || !RESEND_AUDIENCE_ID) {
    console.error("[subscribe] RESEND_API_KEY / RESEND_AUDIENCE_ID not set");
    return Response.json(
      { error: "Newsletter signup is temporarily unavailable." },
      { status: 500 },
    );
  }

  const res = await fetch(
    `https://api.resend.com/audiences/${RESEND_AUDIENCE_ID}/contacts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[subscribe] Resend error", res.status, detail);
    return Response.json(
      { error: "Subscription failed. Please try again." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
