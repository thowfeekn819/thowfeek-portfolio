import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import type { Profile, SiteSettings, SocialLink } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';

const QUICK_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
];

export function Footer({
  profile,
  siteSettings,
  socialLinks,
}: {
  profile: Profile;
  siteSettings: SiteSettings;
  socialLinks: SocialLink[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-subtle bg-surface/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <div className="font-display font-bold text-lg tracking-wider text-ink">
            {profile.brand_name}
          </div>
          <p className="text-sm text-muted mt-1">{siteSettings.footer_note}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-muted">
          {QUICK_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-ink transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center flex-wrap justify-center gap-3">
          {socialLinks.map((link) =>
            link.url ? (
              <a
                key={link.id}
                href={link.url}
                target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={link.label}
                className="p-2.5 rounded-xl glass-card text-muted hover:text-ink hover:border-accent/40 transition-colors"
              >
                <DynamicIcon name={link.icon} className="w-4 h-4" />
              </a>
            ) : null
          )}

          <span className="text-xs text-muted ml-1">
            &copy; {year} {profile.full_name}
          </span>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle hover:border-accent/40 text-xs text-muted hover:text-ink transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
