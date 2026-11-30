import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks';

export default function Hero() {
  const videoRef = useRef(null);
  const reduceMotion = usePrefersReducedMotion();

  // Autoplay the muted loop only while it is on screen, and never when the visitor prefers reduced motion.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.muted = true;
    if (reduceMotion) {
      video.pause();
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <section className="intro" aria-labelledby="intro-title">
      <div className="intro-text">
        <h1 id="intro-title">I connect computer vision to motion control.</h1>
        <p>
          At Beckhoff Automation, I ran a hand-landmark model inside TwinCAT&nbsp;3 so that hand gestures could steer
          XTS movers on a real track. I graduate in December and I am looking for full-time roles in robotics,
          computer vision and industrial automation.
        </p>
      </div>

      <figure className="intro-media">
        <video
          ref={videoRef}
          src="Videos/web/hero.mp4"
          poster="images/web/posters/hero.webp"
          width="536"
          height="636"
          muted
          loop
          playsInline
          preload="metadata"
          controls={reduceMotion}
          aria-label="Camera feed with hand landmarks above TwinCAT's view of four XTS movers following the hand"
        />
        <figcaption>Hand landmarks from the camera, and the four XTS movers responding in TwinCAT.</figcaption>
      </figure>
    </section>
  );
}
