import ContactLinks from './ContactLinks';
import { profile } from '../data/profile';

// The sidebar carries contact links on wide screens. On narrow screens it scrolls away,
// so the same links close out the page, with the full address for anyone who wants to copy it.
export default function Footer() {
  return (
    <footer className="site-footer">
      <ContactLinks emailLabel={profile.email} />
    </footer>
  );
}
