import { siteConfig } from "@/lib/site";

/**
 * Vertical social-share rail shown to the left of an article on desktop and as
 * a horizontal row above the body on mobile. All targets are URL-based share
 * intents, so this stays a server component (no client JS required).
 */
export function ShareBar({ path, title }: { path: string; title: string }) {
  const url = `${siteConfig.url}${path}`;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const links: { name: string; href: string; icon: React.ReactNode }[] = [
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      icon: (
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.64h.05c.53-1 1.83-2.06 3.77-2.06C20.6 8.58 22 10.5 22 14.1V21h-4v-6.1c0-1.46-.03-3.33-2.03-3.33-2.03 0-2.34 1.58-2.34 3.22V21H9V9Z" />
      ),
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      icon: (
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
      ),
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
      icon: (
        <path d="M18.24 2.25h3.31l-7.23 8.26L22.92 21.75h-6.66l-5.22-6.82-5.97 6.82H1.76l7.73-8.84L1.08 2.25h6.83l4.71 6.23 5.62-6.23Zm-1.16 17.52h1.83L7.01 4.13H5.05L17.08 19.77Z" />
      ),
    },
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${t}%20${u}`,
      icon: (
        <path d="M.06 24l1.68-6.13A11.86 11.86 0 0 1 .14 11.9C.14 5.34 5.48 0 12.05 0a11.82 11.82 0 0 1 8.41 3.49 11.82 11.82 0 0 1 3.48 8.42c0 6.56-5.34 11.9-11.9 11.9a11.9 11.9 0 0 1-5.69-1.45L.06 24Zm6.6-3.8c1.68.99 3.28 1.59 5.39 1.59 5.45 0 9.89-4.43 9.89-9.88a9.86 9.86 0 0 0-9.88-9.89c-5.46 0-9.89 4.43-9.89 9.88 0 2.22.65 3.88 1.74 5.62l-.99 3.63 3.74-.95Zm11.39-5.53c-.07-.12-.27-.2-.57-.35-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41Z" />
      ),
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${u}&text=${t}`,
      icon: (
        <path d="M11.94 23.88c6.6 0 11.94-5.35 11.94-11.94C23.88 5.34 18.54 0 11.94 0 5.35 0 0 5.34 0 11.94c0 6.59 5.35 11.94 11.94 11.94ZM5.46 11.68l11.5-4.43c.53-.2 1 .13.82.94l.01-.01-1.96 9.22c-.14.65-.53.81-1.08.5l-3-2.21-1.45 1.39c-.16.16-.3.3-.6.3l.21-3.06 5.56-5.02c.24-.21-.06-.34-.37-.13l-6.87 4.33-2.96-.93c-.64-.2-.66-.64.14-.95Z" />
      ),
    },
    {
      name: "Email",
      href: `mailto:?subject=${t}&body=${u}`,
      icon: (
        <path d="M2 4h20a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm10 7.13L4.32 6H19.7L12 11.13ZM3 7.4V18h18V7.4l-8.45 5.63a1 1 0 0 1-1.1 0L3 7.4Z" />
      ),
    },
  ];

  return (
    <div className="mb-6 lg:mb-0 lg:sticky lg:top-[var(--header-offset)] lg:self-start">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400 lg:text-center">
        Share
      </p>
      <ul className="flex flex-wrap gap-2 lg:flex-col">
        {links.map((l) => (
          <li key={l.name}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share on ${l.name}`}
              title={`Share on ${l.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-hair)] text-gray-600 transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="currentColor"
                aria-hidden="true"
              >
                {l.icon}
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
