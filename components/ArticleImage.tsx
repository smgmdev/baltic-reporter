"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Drop-in replacement for a `fill` next/image that sits inside a `relative`
 * aspect-ratio container. Shows an animated shimmer placeholder while the
 * image decodes, then fades the photo in once it has loaded.
 */
export function ArticleImage({ className = "", ...props }: ImageProps) {
  // The LCP/hero image is marked `priority`. It must paint the instant its bytes
  // arrive — a JS-driven opacity fade would keep it invisible until hydration,
  // which wrecks Largest Contentful Paint. So priority images start fully
  // visible and skip the shimmer; every other image keeps the fade-in.
  const isPriority = Boolean(props.priority);
  const [loaded, setLoaded] = useState(isPriority);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    // A cached image can finish loading before this component commits, so its
    // `onLoad` may fire before mount (which would warn about a state update on
    // an unmounted component) or not fire at all. Reconcile from `complete`.
    if (imgRef.current?.complete) setLoaded(true);
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return (
    <>
      {!isPriority && (
        <span
          aria-hidden="true"
          className={`image-shimmer pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            loaded ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      <Image
        {...props}
        ref={imgRef}
        className={`${className} ${
          isPriority
            ? "opacity-100"
            : `transition-opacity duration-700 ease-out ${
                loaded ? "opacity-100" : "opacity-0"
              }`
        }`}
        onLoad={() => {
          if (mountedRef.current) setLoaded(true);
        }}
      />
    </>
  );
}
