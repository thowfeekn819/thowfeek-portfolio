import { AlertTriangle, RefreshCw } from 'lucide-react';
import {
  AmbientBackdrop,
  BackToTopButton,
  CursorGlow,
  LoadingScreen,
} from '../components/common/MotionPrimitives';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { AboutSection } from '../components/portfolio/AboutSection';
import { ActivitiesSection } from '../components/portfolio/ActivitiesSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { EducationSection } from '../components/portfolio/EducationSection';
import { HeroSection } from '../components/portfolio/HeroSection';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { useActiveSection } from '../hooks/useActiveSection';
import { usePortfolio } from '../hooks/usePortfolio';

const SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'contact',
];

export default function HomePage() {
  const { data, loading, error, reload } = usePortfolio();
  const activeSection = useActiveSection(SECTION_IDS);

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !data || !data.profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void text-ink px-4">
        <div className="glass-card rounded-2xl max-w-md w-full p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold">
            Unable to Connect to Portfolio API
          </h1>
          <p className="text-sm text-muted">
            {error || 'Please ensure the FastAPI backend and MongoDB service are running.'}
          </p>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-accent to-cyan text-white"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const hasResume = Boolean(data.site_settings?.resume_url);

  return (
    <div className="min-h-screen flex flex-col relative">
      <AmbientBackdrop />
      <CursorGlow />

      <Navbar
        brandName={data.profile.brand_name}
        activeSection={activeSection}
        hasResume={hasResume}
      />

      <main className="flex-1">
        <HeroSection
          profile={data.profile}
          socialLinks={data.social_links}
          hasResume={hasResume}
        />
        <AboutSection profile={data.profile} siteSettings={data.site_settings} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <ActivitiesSection activities={data.activities} />
        <EducationSection education={data.education} profile={data.profile} />
        <ContactSection
          profile={data.profile}
          siteSettings={data.site_settings}
          socialLinks={data.social_links}
        />
      </main>

      <Footer
        profile={data.profile}
        siteSettings={data.site_settings}
        socialLinks={data.social_links}
      />
      <BackToTopButton />
    </div>
  );
}
