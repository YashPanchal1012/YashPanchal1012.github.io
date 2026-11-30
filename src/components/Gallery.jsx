import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks';
import { tidy } from '../text';

export default function Gallery({ items }) {
  const [index, setIndex] = useState(0);
  const reduceMotion = usePrefersReducedMotion();
  const item = items[index];

  return (
    <figure className="gallery">
      <div className="gallery-stage">
        <Media key={item.src} item={item} reduceMotion={reduceMotion} />
      </div>
      <figcaption className="gallery-caption">{tidy(item.caption)}</figcaption>

      {items.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Project media">
          {items.map((media, i) => (
            <button
              key={media.src}
              type="button"
              className="thumb"
              aria-pressed={i === index}
              aria-label={media.caption}
              onClick={() => setIndex(i)}
            >
              <img src={media.thumb} alt="" width="192" height="120" loading="lazy" decoding="async" />
              {media.type === 'video' && (
                <span className="thumb-badge" aria-hidden="true">
                  <Play size={10} fill="currentColor" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}

function Media({ item, reduceMotion }) {
  const videoRef = useRef(null);

  // Short silent loops stand in for GIFs, so they play on their own unless motion is reduced.
  useEffect(() => {
    const video = videoRef.current;
    if (item.type !== 'loop' || !video) return;
    video.muted = true;
    if (!reduceMotion) video.play().catch(() => {});
  }, [item.type, reduceMotion]);

  if (item.type === 'image') {
    return (
      <a className="stage-link" href={item.full} target="_blank" rel="noreferrer" title="Open full-size image">
        <img src={item.src} alt={item.caption} decoding="async" />
      </a>
    );
  }

  if (item.type === 'loop') {
    return (
      <video
        ref={videoRef}
        src={item.src}
        poster={item.poster}
        muted
        loop
        playsInline
        preload="metadata"
        controls={reduceMotion}
        aria-label={item.caption}
      />
    );
  }

  return (
    <video src={item.src} poster={item.poster} controls playsInline preload="none" aria-label={item.caption} />
  );
}
