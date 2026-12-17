import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Skill, SkillCategory } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';
import { SectionHeader, SpotlightCard } from '../common/MotionPrimitives';

const CATEGORIES: Array<'All' | SkillCategory> = [
  'All',
  'Programming',
  'Frontend',
  'Android',
  'Backend',
  'Database',
  'Tools',
  'Other',
];

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const shouldReduceMotion = useReducedMotion();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: skills.length };
    for (const skill of skills) {
      counts[skill.category] = (counts[skill.category] || 0) + 1;
    }
    return counts;
  }, [skills]);

  const availableCategories = useMemo(() => {
    return CATEGORIES.filter((cat) => cat === 'All' || (categoryCounts[cat] || 0) > 0);
  }, [categoryCounts]);

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((s) => s.category === selectedCategory);
  }, [skills, selectedCategory]);

  return (
    <section id="skills" className="py-20 sm:py-24 bg-surface/40 border-y border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Tech Stack"
          title="Technical Skills"
          subtitle="Languages, frameworks, databases, and developer tools I work with across web, Android, and backend engineering."
        />

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Skill Categories"
          className="flex flex-wrap gap-2 mb-10"
        >
          {availableCategories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all inline-flex items-center gap-2 ${
                  active
                    ? 'bg-gradient-to-r from-accent to-cyan text-white shadow-glow'
                    : 'glass-card text-muted hover:text-ink hover:border-accent/40'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.5 rounded-md ${
                    active ? 'bg-white/20 text-white' : 'bg-surface text-muted'
                  }`}
                >
                  {categoryCounts[category] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSkills.map((skill, idx) => {
            const hasProficiency =
              typeof skill.proficiency === 'number' && !Number.isNaN(skill.proficiency);

            return (
              <motion.div
                key={skill.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.025, 0.25) }}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                className="h-full"
              >
                <SpotlightCard className="glass-card rounded-2xl p-5 hover:border-accent/45 transition-colors group h-full">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/25 flex items-center justify-center text-cyan-text group-hover:scale-105 transition-transform">
                        <DynamicIcon name={skill.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-base text-ink">
                          {skill.name}
                        </h3>
                        <span className="text-xs font-mono text-muted">
                          {skill.category}
                        </span>
                      </div>
                    </div>
                    {hasProficiency && (
                      <span className="text-xs font-mono font-semibold text-cyan-text bg-cyan/10 px-2 py-0.5 rounded-md">
                        {skill.proficiency}%
                      </span>
                    )}
                  </div>

                  {skill.description && (
                    <p className="mt-3 text-xs sm:text-sm text-muted leading-relaxed">
                      {skill.description}
                    </p>
                  )}

                  {hasProficiency && (
                    <div className="mt-4 pt-1">
                      <div className="h-1.5 w-full rounded-full bg-[var(--track-bg)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent to-cyan"
                          style={{
                            width: `${Math.min(100, Math.max(0, skill.proficiency!))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
