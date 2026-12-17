import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Send,
  User,
} from 'lucide-react';
import { publicApi } from '../../services/api';
import type { Profile, SiteSettings, SocialLink } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';
import { Reveal, SectionHeader, SpotlightCard } from '../common/MotionPrimitives';

const QUICK_SUBJECTS = [
  'Project Collaboration',
  'Internship / Opportunity',
  'Android / Web App Inquiry',
];

export function ContactSection({
  profile,
  siteSettings,
  socialLinks,
}: {
  profile: Profile;
  siteSettings: SiteSettings;
  socialLinks: SocialLink[];
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const validate = (): string | null => {
    if (name.trim().length < 2) return 'Please enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (subject.trim().length < 2) return 'Please enter a subject.';
    if (message.trim().length < 10) {
      return 'Please enter a message with at least 10 characters.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      const res = await publicApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccessMessage(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 bg-surface/40 border-t border-subtle"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Get In Touch"
          title={siteSettings.contact_heading || "Let's Build Something Together."}
          subtitle={
            siteSettings.contact_description ||
            "I'm always interested in connecting with developers, entrepreneurs, innovators, and technology enthusiasts."
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details */}
          <Reveal className="lg:col-span-5 space-y-5">
            <SpotlightCard className="glass-card gradient-border rounded-2xl p-6 sm:p-8">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-accent/15 text-accent-text border border-accent/25">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-muted">
                      Name
                    </p>
                    <p className="text-base font-semibold text-ink mt-0.5">
                      {profile.full_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="p-3 rounded-xl bg-cyan/15 text-cyan-text border border-cyan/25 shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        Email
                      </p>
                      <a
                        href={`mailto:${profile.email}`}
                        className="text-base font-semibold text-ink hover:text-cyan-text transition-colors mt-0.5 inline-block break-all"
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title="Copy email address"
                    aria-label="Copy email address"
                    className="p-2 rounded-xl border border-subtle text-muted hover:text-ink hover:border-cyan/40 transition-colors shrink-0"
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-[var(--status-success-fg)]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-accent/15 text-accent-text border border-accent/25">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-muted">
                      Location
                    </p>
                    <p className="text-base font-semibold text-ink mt-0.5">
                      {profile.location}
                    </p>
                  </div>
                </div>

                {/* Configurable Social Links */}
                <div className="pt-4 border-t border-subtle">
                  <p className="text-xs font-mono uppercase tracking-wider text-muted mb-3">
                    Connect Online
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {socialLinks.map((link) =>
                      link.url ? (
                        <a
                          key={link.id}
                          href={link.url}
                          target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                          rel={
                            link.url.startsWith('mailto:')
                              ? undefined
                              : 'noopener noreferrer'
                          }
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm glass-card hover:border-cyan/50 text-ink transition-colors"
                        >
                          <DynamicIcon name={link.icon} className="w-4 h-4 text-cyan-text" />
                          <span>{link.label}</span>
                        </a>
                      ) : (
                        <span
                          key={link.id}
                          title="URL can be configured in the Admin Dashboard"
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm border border-subtle text-muted/75"
                        >
                          <DynamicIcon name={link.icon} className="w-4 h-4" />
                          <span>{link.label} (Configurable)</span>
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Functional Contact Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-card rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono uppercase tracking-wider text-muted mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl bg-surface/80 border border-subtle text-ink placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-accent/60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono uppercase tracking-wider text-muted mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-surface/80 border border-subtle text-ink placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-accent/60"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-mono uppercase tracking-wider text-muted"
                  >
                    Subject
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_SUBJECTS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSubject(topic)}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-subtle bg-surface/70 text-muted hover:text-ink hover:border-accent/40 transition-colors"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project collaboration, opportunity, or inquiry"
                  className="w-full px-4 py-3 rounded-xl bg-surface/80 border border-subtle text-ink placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-accent/60"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono uppercase tracking-wider text-muted mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your idea, project, or message..."
                  className="w-full px-4 py-3 rounded-xl bg-surface/80 border border-subtle text-ink placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-accent/60 resize-y"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] text-[var(--status-danger-fg)] text-sm"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-[var(--status-success-fg)] text-sm"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-medium text-sm sm:text-base text-white bg-gradient-to-r from-accent to-cyan shadow-glow hover:opacity-95 transition-all hover:-translate-y-0.5 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
