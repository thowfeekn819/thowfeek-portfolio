import { motion, useReducedMotion } from 'framer-motion';
import type { Activity } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';
import { SectionHeader, SpotlightCard } from '../common/MotionPrimitives';

export function ActivitiesSection({ activities }: { activities: Activity[] }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="experience"
      className="py-20 sm:py-24 bg-surface/40 border-y border-subtle"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Journey & Engagement"
          title="Activities & Achievements"
          subtitle="Hackathons, innovation bootcamps, cybersecurity practice, and entrepreneurial exploration."
        />

        <div className="relative max-w-4xl">
          {/* Vertical Gradient Line */}
          <div
            aria-hidden="true"
            className="absolute left-5 sm:left-6 top-2 bottom-2 w-px bg-gradient-to-b from-accent via-cyan to-transparent"
          />

          <div className="space-y-6">
            {activities.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="relative pl-14 sm:pl-16 group"
              >
                {/* Timeline Node */}
                <div className="absolute left-0 top-1.5 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl glass-card gradient-border flex items-center justify-center text-cyan-text shadow-glow group-hover:scale-105 transition-transform">
                  <DynamicIcon name={item.icon} className="w-5 h-5" />
                </div>

                <SpotlightCard className="glass-card rounded-2xl p-5 sm:p-6 hover:border-accent/45 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono text-muted">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase tracking-wider bg-accent/15 text-accent-text border border-accent/25">
                        {item.category}
                      </span>
                    </div>
                    {item.date_label && (
                      <span className="text-xs font-mono text-muted">
                        {item.date_label}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-muted leading-relaxed">
                    {item.description}
                  </p>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
