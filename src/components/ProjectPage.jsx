import { ArrowLeft, ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import Gallery from './Gallery';
import { GithubIcon } from './Icons';
import { projects } from '../data/projects';
import { tidy } from '../text';

export default function ProjectPage({ project, onBack }) {
  const index = projects.findIndex((p) => p.id === project.id);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const { demo, code, docs = [] } = project.links;
  const hasLinks = Boolean(demo || code || docs.length);
  const hasResults = Boolean(project.results?.length || project.note);

  return (
    <article className="project" aria-labelledby="project-title">
      <a className="back-link" href="#projects" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" />
        All projects
      </a>

      <header className="project-header">
        {project.context && <p className="project-context">{tidy(project.context)}</p>}
        <h1 id="project-title">{project.title}</h1>
        <p className="project-tools">{tidy(project.tools.join(' · '))}</p>

        {hasLinks && (
          <div className="project-links">
            {demo && (
              <a className="btn btn-primary" href={demo} target="_blank" rel="noreferrer">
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
        )}
      </header>

      <Gallery items={project.media} />

      {/* The plain version: a few sentences and three steps from what goes in to what comes out. */}
      <section className="project-section" aria-labelledby="simple-title">
        <h2 id="simple-title">In simple words</h2>
        <p className="simple-text">{tidy(project.simple)}</p>
        <ol className="steps">
          {project.steps.map(([Icon, label], i) => (
            <li key={label} className="step">
              <span className="step-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="step-label">{label}</span>
              {i < project.steps.length - 1 && <ArrowRight className="step-arrow" size={18} aria-hidden="true" />}
            </li>
          ))}
        </ol>
      </section>

      <section className="project-section" aria-labelledby="more-title">
        <h2 id="more-title">In more words</h2>
        {project.team && <p className="project-team">{tidy(project.team)}</p>}

        <section className="project-subsection" aria-labelledby="did-title">
          <h3 id="did-title">{project.builtHeading ?? 'What I did'}</h3>
          <ul className="did-list">
            {project.built.map((item) => (
              <li key={item}>{tidy(item)}</li>
            ))}
          </ul>
        </section>

        {hasResults && (
          <section className="project-subsection" aria-labelledby="results-title">
            <h3 id="results-title">Results</h3>
            {project.results?.length > 0 && (
              <ul className="results">
                {project.results.map((result) => (
                  <li key={result.label} className="result">
                    <span className="result-value">{tidy(result.value)}</span>
                    <span className="result-label">{tidy(result.label)}</span>
                  </li>
                ))}
              </ul>
            )}
            {project.note && <p className="result-note">{tidy(project.note)}</p>}
          </section>
        )}
      </section>

      <nav className="pager" aria-label="More projects">
        {previous ? (
          <a className="pager-link" href={`#/project/${previous.id}`}>
            <span className="pager-label">
              <ArrowLeft size={14} aria-hidden="true" />
              Previous
            </span>
            <span className="pager-title">{previous.title}</span>
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a className="pager-link pager-next" href={`#/project/${next.id}`}>
            <span className="pager-label">
              Next
              <ArrowRight size={14} aria-hidden="true" />
            </span>
            <span className="pager-title">{next.title}</span>
          </a>
        )}
      </nav>
    </article>
  );
}
