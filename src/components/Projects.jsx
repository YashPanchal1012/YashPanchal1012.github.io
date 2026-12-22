import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { GithubIcon } from './Icons';
import { projects } from '../data/projects';
import { useCardMotion } from '../hooks';
import { tidy } from '../text';

// How long the cursor has to rest on a card before the card opens into the large preview.
const DWELL_MS = 2000;

const firstVideo = (project) => project.media.find((m) => m.type === 'video' || m.type === 'loop');
const firstStill = (project) => project.media.find((m) => m.type === 'image')?.src ?? project.card;
const cardMedia = (card) => card.querySelector('.card-media');

// The card and the preview share these view-transition names, so the browser morphs one into
// the other: the frame grows from the card to the panel, and the media grows with it.
// Names must be unique on the page, so the card only carries them while it is one end of a morph.
function nameCard(card, named) {
  card.style.viewTransitionName = named ? 'preview-panel' : '';
  cardMedia(card).style.viewTransitionName = named ? 'preview-media' : '';
}

// A project without video shows an image in the preview. Wait for it to decode, so the morph
// grows a picture rather than an empty box, but never hold the page for more than 400 ms.
function previewImageReady() {
  const image = document.querySelector('.preview-media img');
  if (!image) return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, 400);
    image.decode().then(resolve, resolve);
  });
}

const canMorph = () => typeof document.startViewTransition === 'function';

// When the card's own video moves between the card and the preview, both ends of the morph are
// the same live picture, so the stylesheet grows that one video instead of blending two copies.
const liveMorph = (on) => document.documentElement.classList.toggle('morph-live', on);

export default function Projects() {
  const motion = useCardMotion();
  const [expanded, setExpanded] = useState(null);
  const closing = useRef(false);

  // The card's own video moves into the preview, so it keeps playing through the morph,
  // with no reload, no seek and no jump to another frame.
  const open = useCallback((next) => {
    const { card, video } = next;
    const update = () => {
      flushSync(() => setExpanded(next));
      if (!video) return previewImageReady();
      document.querySelector('.preview-media').append(video);
      video.classList.add('is-playing');
      video.play().catch(() => {});
    };
    if (!canMorph()) return update();

    liveMorph(Boolean(video));
    nameCard(card, true);
    const transition = document.startViewTransition(() => {
      nameCard(card, false);
      return update();
    });
    transition.finished.finally(() => liveMorph(false));
  }, []);

  const close = useCallback(() => {
    if (!expanded || closing.current) return;
    const { card, video } = expanded;
    // The video goes back still playing, so it shrinks into the card live, and only stops
    // once it has landed, unless the cursor is back on the card by then.
    const update = () => {
      if (video) cardMedia(card).append(video);
      flushSync(() => setExpanded(null));
    };
    const settle = () => {
      if (!video || card.matches(':hover')) return;
      video.pause();
      video.classList.remove('is-playing');
    };
    if (!canMorph() || !card.isConnected) {
      update();
      return settle();
    }

    closing.current = true;
    liveMorph(Boolean(video));
    const transition = document.startViewTransition(() => {
      update();
      nameCard(card, true);
    });
    transition.finished.finally(() => {
      nameCard(card, false);
      liveMorph(false);
      settle();
      closing.current = false;
    });
  }, [expanded]);

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <h2 id="projects-title" className="section-title">
        Projects
      </h2>
      <ul className="project-grid">
        {projects.map((project, index) => (
          <li key={project.id}>
            <ProjectCard project={project} eager={index < 2} motion={motion} onDwell={open} />
          </li>
        ))}
      </ul>
      {expanded && <ProjectPreview key={expanded.project.id} {...expanded} onClose={close} />}
    </section>
  );
}

function ProjectCard({ project, eager, motion, onDwell }) {
  const hoverPreview = motion === 'hover';
  const preview = motion ? firstVideo(project) : null;
  const mediaRef = useRef(null);
  const videoRef = useRef(null);
  const stillRef = useRef(null);
  const active = useRef(false); // The cursor is on the card, or on a phone, the card is in view.
  const dwell = useRef(null);

  useEffect(() => () => clearTimeout(dwell.current), []);

  // The preview's media box takes the picture's own proportions, so the picture fills it.
  const mediaAspect = () => {
    const video = videoRef.current;
    if (video?.videoWidth) return video.videoWidth / video.videoHeight;
    const still = stillRef.current;
    if (still?.naturalWidth) return still.naturalWidth / still.naturalHeight;
    return 16 / 10;
  };

  // The video is built by hand rather than by React, so it can move into the preview and back
  // without React tearing it down. It is only created on the first hover, or on a phone the
  // first time the card is in view, so the home page loads no video up front.
  const videoElement = () => {
    if (videoRef.current) return videoRef.current;
    const video = document.createElement('video');
    Object.assign(video, { src: preview.src, muted: true, loop: true, playsInline: true, preload: 'auto', tabIndex: -1 });
    video.setAttribute('aria-hidden', 'true');
    // A video that finishes loading after the card stopped being active stays paused and hidden.
    video.addEventListener('playing', () => {
      if (active.current || video.parentElement !== mediaRef.current) video.classList.add('is-playing');
      else video.pause();
    });
    mediaRef.current.append(video);
    videoRef.current = video;
    return video;
  };

  // On a phone, the video plays while most of the card is on screen and pauses once it scrolls away,
  // so only the videos in view load and play.
  useEffect(() => {
    if (motion !== 'autoplay' || !preview) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        active.current = entry.isIntersecting;
        if (entry.isIntersecting) videoElement().play().catch(() => {});
        else videoRef.current?.pause();
      },
      { threshold: 0.6 },
    );
    observer.observe(mediaRef.current);
    return () => {
      observer.disconnect();
      videoRef.current?.pause();
    };
  }, [motion, preview]);

  const start = (event) => {
    if (!hoverPreview) return;
    active.current = true;

    const card = event.currentTarget;
    clearTimeout(dwell.current);
    dwell.current = setTimeout(() => {
      onDwell({ project, card, video: videoRef.current, aspect: mediaAspect() });
    }, DWELL_MS);

    if (!preview) {
      // Fetch the preview image now, so it is ready if the card opens.
      if (!stillRef.current) {
        stillRef.current = new Image();
        stillRef.current.src = firstStill(project);
      }
      return;
    }
    // A video still playing, such as one just back from the preview, carries on where it is.
    const video = videoElement();
    if (!video.paused) return;
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  const stop = () => {
    if (!hoverPreview) return;
    active.current = false;
    clearTimeout(dwell.current);
    // Once the video has moved into the preview, the preview owns it.
    const video = videoRef.current;
    if (video && video.parentElement === mediaRef.current) {
      video.pause();
      video.classList.remove('is-playing');
    }
  };

  return (
    <a className="card" href={`#/project/${project.id}`} onMouseEnter={start} onMouseLeave={stop}>
      <div className="card-media" ref={mediaRef}>
        <img
          src={project.card}
          alt=""
          width="800"
          height="500"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
      <div className="card-body">
        <h3 className="card-title">{project.title}</h3>
        <p className="card-summary">{tidy(project.summary)}</p>
        <p className="card-tools">{tidy(project.tools.slice(0, 4).join(' · '))}</p>
      </div>
    </a>
  );
}

// The card, grown to fill most of the screen over a blurred page: more than the card shows and
// less than the project page, with the plain summary, the results and the links. It closes when the
// cursor leaves it, on Escape, on a click outside it, or when the visitor scrolls.
function ProjectPreview({ project, video, aspect, onClose }) {
  const { demo, code, docs = [] } = project.links;
  const results = project.results ?? [];
  const href = `#/project/${project.id}`;

  // The whole panel opens the project page, except where a click lands on one of its own links.
  const openProject = (event) => {
    if (!event.target.closest('a')) window.location.hash = href;
  };

  const panelRef = useRef(null);

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    // Scrolling outside the panel means the visitor has moved on. Over the panel, the wheel scrolls
    // the details if they overflow, and the page behind stays where it is.
    const onWheel = (event) => {
      const panel = panelRef.current;
      if (!panel.contains(event.target)) return onClose();
      const details = panel.querySelector('.preview-info');
      const scrollsDetails = details.contains(event.target) && details.scrollHeight > details.clientHeight;
      if (!scrollsDetails) event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
    };
  }, [onClose]);

  return createPortal(
    <div className="preview">
      <div className="preview-backdrop" onClick={onClose} />
      <div
        ref={panelRef}
        className="preview-panel"
        style={{ '--media-aspect': aspect }}
        onClick={openProject}
        onMouseLeave={onClose}
      >
        {/* The card's video is moved in here while the preview is open. */}
        <div className="preview-media">{!video && <img src={firstStill(project)} alt="" decoding="async" />}</div>
        <div className="preview-info">
          <div className="preview-intro">
            {project.context && <p className="preview-context">{tidy(project.context)}</p>}
            <h3 className="preview-title">{project.title}</h3>
            {/* The links come right under the title, so they stay in view however long the summary is. */}
            <div className="preview-links">
              <a className="btn btn-primary" href={href}>
                Open project
                <ArrowRight size={15} aria-hidden="true" />
              </a>
              {demo && (
                <a className="btn" href={demo} target="_blank" rel="noreferrer">
                  Live demo
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              {code && (
                <a className="btn" href={code} target="_blank" rel="noreferrer">
                  <GithubIcon size={15} aria-hidden="true" />
                  Code
                </a>
              )}
              {docs.map((doc) => (
                <a key={doc.href} className="btn" href={doc.href} target="_blank" rel="noreferrer">
                  <FileText size={15} aria-hidden="true" />
                  {doc.label}
                </a>
              ))}
            </div>
            <p className="preview-overview">{tidy(project.simple)}</p>
          </div>
          <div className="preview-details">
            {results.length > 0 && (
              <ul className="preview-results">
                {results.map((result) => (
                  <li key={result.label}>
                    <span className="preview-result-value">{tidy(result.value)}</span>
                    <span className="preview-result-label">{tidy(result.label)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="preview-tools">{tidy(project.tools.join(' · '))}</p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
