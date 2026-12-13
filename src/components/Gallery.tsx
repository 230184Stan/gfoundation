/** Photo grid for a program or event. The first photo is shown largest. Renders nothing if empty. */
export default function Gallery({ images, label }: { images: string[]; label: string }) {
  if (!images || images.length === 0) return null;
  return (
    <div className={`gallery gallery-${Math.min(images.length, 3)}`}>
      {images.map((src, i) => (
        <a
          key={src}
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className={`gallery-item${i === 0 ? ' gallery-first' : ''}`}
          aria-label={`${label}: photo ${i + 1} of ${images.length} (opens full size)`}
        >
          <img src={src} alt={`${label} — photo ${i + 1}`} loading="lazy" decoding="async" />
        </a>
      ))}
    </div>
  );
}
