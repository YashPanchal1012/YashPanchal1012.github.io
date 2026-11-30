import { Moon, Sun } from 'lucide-react';
import ContactLinks from './ContactLinks';
import { profile } from '../data/profile';

const SECTIONS = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
];

export default function Sidebar({ theme, onToggleTheme, activeSection, onNavigate }) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="sidebar">
      <div className="sidebar-head">
        <a className="sidebar-name" href="#top" onClick={(event) => onNavigate(event, 'top')}>
          {profile.name}
        </a>
        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
        >
          {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
        </button>
      </div>

      <p className="sidebar-role">{profile.role}</p>
      <p className="sidebar-edu">
        {profile.education}
        <br />
        {profile.educationDetail}
      </p>

      <nav className="sidebar-nav" aria-label="Sections">
        <ul>
          {SECTIONS.map(({ id, label }) => {
            const active = activeSection === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active ? 'nav-link active' : 'nav-link'}
                  aria-current={active ? 'true' : undefined}
                  onClick={(event) => onNavigate(event, id)}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <ContactLinks className="sidebar-links" />
    </header>
  );
}
