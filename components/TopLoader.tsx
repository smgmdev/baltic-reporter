"use client";

import NextTopLoader from "nextjs-toploader";

export function TopLoader() {
  return (
    <NextTopLoader
      color="#c41e3a"
      height={3}
      showSpinner={false}
      shadow="none"
      zIndex={1600}
    />
  );
}
