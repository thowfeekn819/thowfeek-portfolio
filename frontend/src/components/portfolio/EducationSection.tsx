import { motion, useReducedMotion } from 'framer-motion';
import { Compass, GraduationCap, MapPin, Target } from 'lucide-react';
import type { Education, Profile } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';
import { Reveal, SectionHeader, SpotlightCard } from '../common/MotionPrimitives';

export function EducationSection({
  education,
  profile,
}: {
  education: Education[];
  profile: Profile;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="education" className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Education */}
        <div>
          <SectionHeader
            eyebrow="Academic Foundation"
            title="Education"
            subtitle="Building core computer science and Internet of Things engineering foundations."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {education.map((edu, idx) => (
              <Reveal key={edu.id} delay={idx * 0.08}>
                <SpotlightCard className="glass-card gradient-border rounded-2xl p-6 sm:p-8 h-full">
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center text-cyan-text">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-cyan/15 text-cyan-text border border-cyan/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                          {edu.status}
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                        {edu.degree}
                      </h3>

                      <p className="mt-2 text-base font-medium text-accent-text">
                        {edu.institution}
                      </p>

                      {edu.specialization && (
                        <p className="mt-1 text-sm text-muted">
                          Specialization:{' '}
                          <span className="text-ink font-medium">{edu.specialization}</span>
                        </p>
                      )}

                      {edu.description && (
                        <p className="mt-4 text-sm text-muted leading-relaxed">
                          {edu.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-subtle flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-cyan-text" />
                        {edu.location}
                      </span>
                      {edu.period && <span>{edu.period}</span>}
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}

            {/* Career Objective Highlight Card */}
            <Reveal delay={0.12}>
              <SpotlightCard className="relative rounded-2xl p-6 sm:p-8 h-full border border-accent/30 bg-gradient-to-br from-accent/15 via-card to-cyan/10 shadow-glow">
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-widest bg-surface/80 border border-subtle text-cyan-text mb-5">
                      <Target className="w-3.5 h-3.5" />
                      <span>Career Objective</span>
                    </div>
                    <blockquote className="font-display text-lg sm:text-xl font-medium text-ink leading-relaxed">
                      &ldquo;{profile.career_objective}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-6 pt-4 border-t border-subtle flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-muted">
                    <span>{profile.full_name}</span>
                    <span className="text-gradient font-semibold">{profile.tagline}</span>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <div id="interests">
            <SectionHeader
              eyebrow="Focus Domains"
              title="Areas of Interest"
              subtitle="Fields where I continuously learn, experiment, and build."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {profile.interests.map((interest, idx) => (
                <motion.div
                  key={`${interest.title}-${idx}`}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  className="h-full"
                >
                  <SpotlightCard className="glass-card rounded-2xl p-5 hover:border-cyan/40 transition-colors group h-full">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-cyan/20 border border-accent/25 flex items-center justify-center text-cyan-text group-hover:scale-105 transition-transform">
                        {interest.icon ? (
                          <DynamicIcon name={interest.icon} className="w-5 h-5" />
                        ) : (
                          <Compass className="w-5 h-5" />
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-muted/70">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-base text-ink">
                      {interest.title}
                    </h3>
                    {interest.description && (
                      <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                        {interest.description}
                      </p>
                    )}
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
