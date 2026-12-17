import { Building2, CheckCircle2, Mail, MapPin, Sparkles } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import type { Profile, SiteSettings } from '../../types/portfolio';
import { Reveal, SectionHeader, SpotlightCard } from '../common/MotionPrimitives';

export function AboutSection({
  profile,
  siteSettings,
}: {
  profile: Profile;
  siteSettings: SiteSettings;
}) {
  const showStats = siteSettings.show_stats && profile.stats && profile.stats.length > 0;

  return (
    <section id="about" className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Profile & Story"
          title={profile.about_heading || 'About Me'}
          subtitle="Combining engineering fundamentals, modern software development, cybersecurity curiosity, and entrepreneurial vision."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Portrait + Quick Identity Card */}
          <Reveal className="lg:col-span-4 space-y-5">
            <SpotlightCard className="glass-card gradient-border rounded-2xl p-4">
              <div className="rounded-xl overflow-hidden aspect-[4/4.2] bg-surface">
                <img
                  src={resolveAssetUrl(profile.profile_image_url)}
                  alt={`${profile.full_name} profile`}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5 text-ink font-medium">
                  <MapPin className="w-4 h-4 text-cyan-text shrink-0" />
                  <span>{profile.location}</span>
                </div>
                {profile.venture_name && (
                  <div className="flex items-center gap-2.5 text-muted">
                    <Building2 className="w-4 h-4 text-accent-text shrink-0" />
                    <span>{profile.venture_name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-muted">
                  <Mail className="w-4 h-4 text-cyan-text shrink-0" />
                  <a
                    href={`mailto:${profile.email}`}
                    className="hover:text-ink transition-colors truncate"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>
            </SpotlightCard>

            {profile.technical_interests && profile.technical_interests.length > 0 && (
              <SpotlightCard className="glass-card rounded-2xl p-5">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-ink mb-3.5 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-text" />
                  Technical Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.technical_interests.map((item) => (
                    <span
                      key={item}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-accent/10 text-ink border border-accent/25 hover:border-cyan/45 transition-colors"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            )}
          </Reveal>

          {/* Narrative & Highlights */}
          <Reveal delay={0.1} className="lg:col-span-8 space-y-6">
            <SpotlightCard className="glass-card rounded-2xl p-6 sm:p-8">
              <div className="space-y-4">
                {profile.about_paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={`leading-relaxed ${
                      idx === 0
                        ? 'text-base sm:text-lg text-ink font-medium border-l-2 border-cyan pl-4'
                        : 'text-base sm:text-[16.5px] text-muted'
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </SpotlightCard>

            {profile.highlights && profile.highlights.length > 0 && (
              <SpotlightCard className="glass-card rounded-2xl p-6 sm:p-7">
                <h3 className="font-display text-lg font-semibold text-ink mb-4">
                  Personal Highlights
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {profile.highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-surface/70 border border-subtle hover:border-accent/35 transition-colors"
                    >
                      <CheckCircle2 className="w-5 h-5 text-cyan-text shrink-0 mt-0.5" />
                      <span className="text-sm text-ink/90 leading-snug">{highlight}</span>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            )}

            {profile.venture_name && (
              <SpotlightCard className="glass-card gradient-border rounded-2xl p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-accent/15 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        Venture Vision
                      </p>
                      <h3 className="font-display text-lg font-bold text-ink">
                        {profile.venture_name}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center self-start sm:self-center px-3 py-1 rounded-full text-xs font-mono bg-cyan/15 text-cyan-text border border-cyan/30">
                    Entrepreneurship
                  </span>
                </div>
              </SpotlightCard>
            )}

            {showStats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {profile.stats.map((stat, idx) => (
                  <SpotlightCard
                    key={idx}
                    className="glass-card gradient-border rounded-2xl p-5 text-center"
                  >
                    <div className="font-display text-2xl sm:text-3xl font-bold text-gradient">
                      {stat.value}
                      {stat.suffix}
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
