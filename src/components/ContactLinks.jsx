import { FileText, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';
import { profile } from '../data/profile';

export default function ContactLinks({ className = '', emailLabel = 'Email' }) {
  return (
    <ul className={`contact-links ${className}`}>
      <li>
        <a href={profile.resume} target="_blank" rel="noreferrer">
          <FileText size={16} aria-hidden="true" />
          Resume
        </a>
      </li>
      <li>
        <a href={`mailto:${profile.email}`} title={profile.email}>
          <Mail size={16} aria-hidden="true" />
          {emailLabel}
        </a>
      </li>
      <li>
        <a href={profile.github} target="_blank" rel="noreferrer">
          <GithubIcon size={16} aria-hidden="true" />
          GitHub
        </a>
      </li>
      <li>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          <LinkedinIcon size={16} aria-hidden="true" />
          LinkedIn
        </a>
      </li>
    </ul>
  );
}
