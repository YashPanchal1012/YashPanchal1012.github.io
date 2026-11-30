import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Experience from './components/Experience';
import ProjectPage from './components/ProjectPage';
import Footer from './components/Footer';
import { projects } from './data/projects';
import { profile } from './data/profile';

const SECTIONS = ['projects', 'experience'];
const THEME_KEY = 'theme';
const HOME_TITLE = `${profile.name} | ${profile.role}`;

// Routes live in the hash so the site works on GitHub Pages without server rewrites.
function parseRoute(hash) {
  const match = /^#\/project\/([\w-]+)$/.exec(hash);
  const project = match && projects.find((p) => p.id === match[1]);
  return project ? { page: 'project', id: project.id } : { page: 'home' };
}

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function jumpTo(top) {
  window.scrollTo({ top, behavior: 'instant' });
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [theme, setTheme] = useState(readTheme);
  const [activeSection, setActiveSection] = useState(null);

  const routeRef = useRef(route);
  // Where the visitor was on the home page before opening a project, so returning lands on the same card.
  const homeScroll = useRef(null);
  // A section to scroll to once the home page renders: set by deep links and by sidebar links on project pages.
  const pendingSection = useRef(SECTIONS.find((id) => window.location.hash === `#${id}`) ?? null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  }, [theme]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const onHashChange = () => {
      if (routeRef.current.page === 'home') homeScroll.current = window.scrollY;
      setRoute(parseRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Runs after the new route is in the DOM, so section elements exist before we scroll to them.
  useLayoutEffect(() => {
    const previous = routeRef.current;
    routeRef.current = route;

    if (route.page === 'project') {
      jumpTo(0);
      return;
    }

    const section = pendingSection.current;
    pendingSection.current = null;
    if (section === 'top') jumpTo(0);
    else if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'instant' });
    else if (previous.page === 'project' && homeScroll.current !== null) jumpTo(homeScroll.current);
  }, [route]);

  useEffect(() => {
    const project = route.page === 'project' && projects.find((p) => p.id === route.id);
    document.title = project ? `${project.title} | ${profile.name}` : HOME_TITLE;
  }, [route]);

  // Highlight the sidebar link for the section currently in view.
  useEffect(() => {
    if (route.page !== 'home') {
      setActiveSection('projects');
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = null;
      for (const id of SECTIONS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActiveSection(atBottom ? SECTIONS[SECTIONS.length - 1] : current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [route.page]);

  const navigate = useCallback((event, id) => {
    if (routeRef.current.page === 'home') {
      // Already home: scroll without touching the URL.
      event.preventDefault();
      if (id === 'top') window.scrollTo({ top: 0 });
      else document.getElementById(id)?.scrollIntoView();
    } else {
      // On a project page: the link's hash routes home, then the layout effect scrolls here.
      pendingSection.current = id;
    }
  }, []);

  const backToProjects = useCallback(() => {
    // Arrived straight on a project page, so there is no earlier position to restore.
    if (homeScroll.current === null) pendingSection.current = 'projects';
  }, []);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const skipToContent = (event) => {
    event.preventDefault();
    document.getElementById('main')?.focus();
  };

  const project = route.page === 'project' ? projects.find((p) => p.id === route.id) : null;

  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToContent}>
        Skip to content
      </a>
      <div className="shell">
        <Sidebar theme={theme} onToggleTheme={toggleTheme} activeSection={activeSection} onNavigate={navigate} />
        <main id="main" className="main" tabIndex={-1}>
          {project ? (
            <ProjectPage key={project.id} project={project} onBack={backToProjects} />
          ) : (
            <>
              <Hero />
              <Projects />
              <Experience />
            </>
          )}
          <Footer />
        </main>
      </div>
    </>
  );
}
