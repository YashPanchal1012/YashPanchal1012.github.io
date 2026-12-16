import { useEffect, useRef, useState } from 'react';
import { Check, FileText, Mail } from 'lucide-react';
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
        <EmailLink label={emailLabel} />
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

// Many visitors have no mail app set up, so a click copies the address instead of opening one.
// It stays a mailto link, so middle-click and "copy link" still work, and if the browser refuses
// the clipboard, the click falls back to opening the mail app.
function EmailLink({ label }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (event) => {
    if (!navigator.clipboard) return;
    event.preventDefault();
    const mailto = event.currentTarget.href;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = mailto;
    }
  };

  return (
    <a href={`mailto:${profile.email}`} title={`Copy ${profile.email}`} onClick={copy}>
      {copied ? <Check size={16} aria-hidden="true" /> : <Mail size={16} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Email copied' : label}</span>
    </a>
  );
}
