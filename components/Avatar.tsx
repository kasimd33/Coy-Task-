"use client";

import { useState } from "react";

interface AvatarProps {
  src: string;
  alt: string;
  seed: string;
  className?: string;
}

/**
 * Portrait image with graceful fallback: if the remote photo fails to load
 * (e.g. no network), swaps to a deterministic placeholder so the UI never
 * shows a broken image.
 */
export default function Avatar({ src, alt, seed, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const fallbackSrc = `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/800`;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={failed ? fallbackSrc : src}
      alt={alt}
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
