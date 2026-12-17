import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Download, Mail, Sparkles } from 'lucide-react';
import { publicApi, resolveAssetUrl } from '../../services/api';
import type { Profile, SocialLink } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';

export function HeroSection({
  profile,
  socialLinks,
  hasResume = true,
}: {
  profile: Profile;
  socialLinks: SocialLink[];
  hasResume?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const titles = profile.titles.length > 0 ? profile.titles : ['Full-Stack Developer'];
  const [titleIndex, setTitleIndex] = useState(0);

  useEffect(() => {
    if (titles.length <= 1) return;
    const timer = setInterval(() => {
      setTitleIndex((prev) => (prev + 1) % titles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [titles.length]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const focusChips = profile.technical_interests?.slice(0, 4) || [];

  return (
    <section
      id="home"
      className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-10 pb-8 sm:pt-14 lg:pt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-xs font-mono tracking-widest uppercase text-accent-text shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan" />
              </span>
              {profile.availability_badge}
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight text-ink leading-[1.08]">
                {profile.hero_greeting}
              </h1>

              <div className="h-10 sm:h-12 flex items-center gap-2 overflow-hidden">
                <span className="font-mono text-sm sm:text-base text-muted select-none">
                  &gt;_
                </span>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={titles[titleIndex]}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -14 }}
                    transition={{ duration: 0.32 }}
                    className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold text-gradient"
                  >
                    {titles[titleIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl">
              {profile.hero_description}
            </p>

            <div className="inline-flex items-center gap-2.5 text-sm sm:text-base font-medium text-ink/90 italic border-l-2 border-accent pl-4 py-1 bg-accent/5 rounded-r-xl pr-4">
              <Sparkles className="w-4 h-4 text-cyan-text shrink-0" />
              <span>&ldquo;{profile.tagline}&rdquo;</span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm sm:text-base text-white bg-gradient-to-r from-accent to-cyan shadow-glow hover:opacity-95 transition-all hover:-translate-y-0.5"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              {hasResume && (
                <a
                  href={publicApi.resumeDownloadUrl()}
                  download
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm sm:text-base glass-card gradient-border text-ink hover:-translate-y-0.5 transition-transform"
                >
                  <Download className="w-4 h-4 text-cyan-text" />
                  <span>Download Resume</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm sm:text-base border border-subtle bg-card/70 text-ink hover:border-accent/50 hover:bg-card transition-all"
              >
                <Mail className="w-4 h-4 text-accent-text" />
                <span>Contact Me</span>
              </button>
            </div>

            {/* Focus Strip */}
            {focusChips.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-muted mr-1">
                  Focus:
                </span>
                {focusChips.map((chip) => (
                  <span
                    key={chip}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono bg-surface/80 border border-subtle text-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right Column: Portrait */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[330px] sm:max-w-[380px]">
              {/* Glow backdrop */}
              <div
                aria-hidden="true"
                className="absolute -inset-5 rounded-[2.25rem] bg-gradient-to-tr from-accent/30 via-cyan/20 to-transparent blur-2xl opacity-80"
              />

              <motion.div
                animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative rounded-[1.85rem] p-[2px] bg-gradient-to-br from-accent/70 via-cyan/50 to-accent/30 shadow-glow"
              >
                <div className="rounded-[1.72rem] overflow-hidden bg-card aspect-[4/4.5] relative">
                  <img
                    src={resolveAssetUrl(profile.profile_image_url)}
                    alt={`${profile.full_name} portrait`}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                    <div className="flex items-center justify-between gap-2 text-xs text-white/95 font-mono">
                      <span className="font-semibold tracking-wide">{profile.full_name}</span>
                      <span className="text-sky-300">{profile.location}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Social Strip + Scroll Indicator */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-12 pt-6 border-t border-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {socialLinks.map((link) => {
            const isConfigured = Boolean(link.url && link.url.trim().length > 0);
            if (!isConfigured) {
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollTo('contact')}
                  title={`${link.label} link can be configured in the Admin Panel`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm glass-card text-muted hover:text-ink hover:border-accent/40 transition-all hover:-translate-y-0.5"
                >
                  <DynamicIcon name={link.icon} className="w-4 h-4 text-accent-text" />
                  <span>{link.label}</span>
                </button>
              );
            }
            return (
              <a
                key={link.id}
                href={link.url}
                target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm glass-card text-muted hover:text-ink hover:border-accent/50 transition-all hover:-translate-y-0.5"
              >
                <DynamicIcon name={link.icon} className="w-4 h-4 text-cyan-text" />
                <span>{link.label}</span>
              </a>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollTo('about')}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted hover:text-ink transition-colors"
        >
          <span>Scroll Down</span>
          <motion.span
            animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ArrowDown className="w-4 h-4 text-cyan-text" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}
