import { projects } from '../data/projects';
import { tidy } from '../text';

export default function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <h2 id="projects-title" className="section-title">
        Projects
      </h2>
      <ul className="project-grid">
        {projects.map((project, index) => (
          <li key={project.id}>
            <a className="card" href={`#/project/${project.id}`}>
              <div className="card-media">
                <img
                  src={project.card}
                  alt=""
                  width="800"
                  height="500"
                  loading={index < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </div>
              <div className="card-body">
                <h3 className="card-title">{project.title}</h3>
                <p className="card-summary">{tidy(project.summary)}</p>
                <p className="card-tools">{tidy(project.tools.slice(0, 4).join(' · '))}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
