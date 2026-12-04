import { experience } from '../data/experience';
import { tidy } from '../text';

export default function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <h2 id="experience-title" className="section-title">
        Experience
      </h2>
      <ol className="xp-list">
        {experience.map((job) => (
          <li key={`${job.org}-${job.role}`} className="xp">
            {job.logo && (
              <img className="xp-logo" src={job.logo} alt="" loading="lazy" />
            )}
            <div className="xp-body">
              <div className="xp-head">
                <h3 className="xp-org">{job.org}</h3>
                <span className="xp-period">{job.period}</span>
              </div>
              <p className="xp-role">
                {job.role} · {job.location}
              </p>
              <ul className="xp-bullets">
                {job.bullets.map((bullet) => (
                  <li key={bullet}>{tidy(bullet)}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
