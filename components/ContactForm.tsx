"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { SelectMenu } from "@/components/SelectMenu";

type Status = "idle" | "submitting" | "done" | "error";

const DEFAULT_PURPOSES = ["Press Release", "Editorial Stories", "Banners and Ads"];

/**
 * Advertise / contact form. All fields are required, including a Terms of
 * Service agreement checkbox that must be ticked before the form can send.
 * POSTs to /api/contact, which emails the submission via Resend.
 *
 * Reused across pages (Advertise, Help, Submit a Tip, ...) with a different
 * `purposes` list so no page needs to print a raw mailto: address — the
 * recipient stays server-side in /api/contact.
 */
export function ContactForm({
  purposes = DEFAULT_PURPOSES,
  purposeLabel = "Purpose",
  purposePlaceholder = "Select a purpose…",
}: {
  purposes?: string[];
  purposeLabel?: string;
  purposePlaceholder?: string;
}) {
  const ids = {
    name: useId(),
    email: useId(),
    purpose: useId(),
    message: useId(),
    agree: useId(),
  };
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [purpose, setPurpose] = useState("");
  const [message, setMessage] = useState("");
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const canSubmit =
    name.trim() &&
    email.trim() &&
    purpose &&
    message.trim() &&
    agree &&
    status !== "submitting";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, purpose, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className="rounded-lg border border-[var(--color-hair)] bg-gray-50 px-4 py-4 text-sm text-gray-700"
      >
        Thanks for reaching out — your message has been sent. Our team will get
        back to you shortly.
      </div>
    );
  }

  const fieldClass =
    "w-full rounded-md border border-[var(--color-hair)] bg-white px-4 py-3 text-base text-gray-900 outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] disabled:opacity-60";
  const labelClass = "mb-1.5 block text-sm font-semibold text-gray-900";

  return (
    <form onSubmit={handleSubmit} className="not-prose flex flex-col gap-5" noValidate>
      <div>
        <label htmlFor={ids.name} className={labelClass}>
          Name <span className="text-[var(--color-accent)]">*</span>
        </label>
        <input
          id={ids.name}
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={status === "submitting"}
          className={fieldClass}
          placeholder="Your name"
        />
      </div>

      <div>
        <label htmlFor={ids.email} className={labelClass}>
          Email <span className="text-[var(--color-accent)]">*</span>
        </label>
        <input
          id={ids.email}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === "submitting"}
          className={fieldClass}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor={ids.purpose} className={labelClass}>
          {purposeLabel} <span className="text-[var(--color-accent)]">*</span>
        </label>
        <SelectMenu
          id={ids.purpose}
          value={purpose}
          onChange={setPurpose}
          disabled={status === "submitting"}
          placeholder={purposePlaceholder}
          options={purposes.map((p) => ({ value: p, label: p }))}
        />
      </div>

      <div>
        <label htmlFor={ids.message} className={labelClass}>
          Message <span className="text-[var(--color-accent)]">*</span>
        </label>
        <textarea
          id={ids.message}
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={status === "submitting"}
          className={`${fieldClass} resize-y`}
          placeholder="Tell us a bit about what you have in mind…"
        />
      </div>

      <label htmlFor={ids.agree} className="flex items-start gap-3 text-sm text-gray-700">
        <input
          id={ids.agree}
          type="checkbox"
          required
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          disabled={status === "submitting"}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
        />
        <span>
          I have read and agree to the{" "}
          <Link href="/terms-of-service" className="text-[var(--color-accent)] underline">
            Terms of Service
          </Link>
          . <span className="text-[var(--color-accent)]">*</span>
        </span>
      </label>

      {status === "error" && (
        <p className="text-sm text-[var(--color-accent)]">{error}</p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="self-start rounded-md bg-[var(--color-accent)] px-6 py-3 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
