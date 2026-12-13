'use client';

import { useEffect, useState } from 'react';

/**
 * Cross-fading background slideshow for a banner.
 * - 0 images: renders nothing (the banner keeps its default background photo)
 * - 1 image:  a still banner
 * - 2+ images: auto-advances every `intervalSeconds`, with dots to jump to a slide
 */
export default function BannerSlides({
  images,
  intervalSeconds,
}: {
  images: string[];
  intervalSeconds: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // `index` is a dependency so a manual click restarts the countdown.
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), intervalSeconds * 1000);
    return () => window.clearTimeout(id);
  }, [count, paused, intervalSeconds, index]);

  if (count === 0) return null;
  const current = index % count;

  return (
    <>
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

      {count > 1 && (
        <div
          className="banner-dots"
          role="group"
          aria-label="Banner slides"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`banner-dot${i === current ? ' active' : ''}`}
              aria-label={`Show slide ${i + 1} of ${count}`}
              aria-current={i === current}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </>
  );
}
