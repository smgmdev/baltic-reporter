"use client";

import { useState, useRef, useEffect } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

/**
 * Custom select styled to match the site's form fields (rounded, hairline
 * border, accent focus) — replaces the default native <select> UI so the
 * dropdown looks consistent across browsers/OSes. Closes on outside click or
 * Escape; supports ArrowUp/Down + Enter.
 */
export function SelectMenu({
  id,
  value,
  onChange,
  options,
  placeholder = "Select…",
  disabled = false,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  function choose(v: string) {
    onChange(v);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((i) =>
        Math.max(0, Math.min(options.length - 1, e.key === "ArrowDown" ? i + 1 : i - 1)),
      );
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (options[active]) choose(options[active].value);
    }
  }

  const fieldClass =
    "w-full rounded-md border border-[var(--color-hair)] bg-white px-4 py-3 text-base outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] disabled:opacity-60";

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={`${fieldClass} flex items-center justify-between text-left ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span className={selected ? "text-gray-900" : "text-gray-400"}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden
          style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s", flexShrink: 0 }}
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-20 left-0 right-0 mt-1 max-h-64 overflow-auto rounded-md border border-[var(--color-hair)] bg-white shadow-lg"
        >
          {options.map((o, i) => {
            const isSel = o.value === value;
            const isActive = i === active;
            return (
              <li
                key={o.value}
                role="option"
                aria-selected={isSel}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o.value)}
                className={`flex items-center justify-between px-4 py-2.5 text-base cursor-pointer ${isActive ? "bg-gray-50" : "bg-white"} ${isSel ? "font-semibold" : ""}`}
              >
                <span>{o.label}</span>
                {isSel && <span className="text-[var(--color-accent)]">✓</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
