"use client";

import { useState } from "react";
import { SocialLinks } from "./SocialLinks";
import { siteConfig } from "@/lib/site";

export function ShareToggle({
  path = "/",
  title = siteConfig.name,
  variant = "light",
}: {
  path?: string;
  title?: string;
  variant?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2 text-sm font-bold uppercase tracking-wide transition-colors ${
          variant === "light"
            ? "border-white/30 text-white hover:border-white hover:bg-white hover:text-[#1e4d43]"
            : "border-[#1e4d43]/30 text-[#1e4d43] hover:border-[#1e4d43] hover:bg-[#1e4d43] hover:text-white"
        }`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
        </svg>
        Share
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          open ? "max-w-md opacity-100" : "max-w-0 opacity-0"
        }`}
      >
        <SocialLinks path={path} title={title} variant={variant} />
      </div>
    </div>
  );
}
