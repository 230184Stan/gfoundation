'use client';

import { useEffect, useState } from 'react';

/**
 * Cross-fading background slideshow for a banner.
 * - 0 images: renders nothing (the banner keeps its default background photo)
 * - 1 image:  a still banner
 * - 2+ images: auto-advances every `intervalSeconds` (visitors cannot change slides themselves)
 */
export default function BannerSlides({
  images,
  intervalSeconds,
}: {
  images: string[];
  intervalSeconds: number;
}) {
  const [index, setIndex] = useState(0);
  const count = images.length;

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), intervalSeconds * 1000);
    return () => window.clearInterval(id);
  }, [count, intervalSeconds]);

  if (count === 0) return null;
  const current = index % count;

  return (
    <div className="banner-slides" aria-hidden="true">
      {images.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`banner-slide${i === current ? ' active' : ''}`}
          loading={i === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}
      <div className="banner-overlay" />
    </div>
  );
}
