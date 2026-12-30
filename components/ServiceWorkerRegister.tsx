"use client";

import { useEffect } from "react";

/**
 * Registers the PWA service worker (/sw.js) after the page has loaded.
 *
 * Production only: in dev the SW's caching fights Next's hot reload. Registering
 * on `load` keeps it off the critical path so it never delays first paint.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration failures are non-fatal — the site still works online.
      });
    };
    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register);
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
