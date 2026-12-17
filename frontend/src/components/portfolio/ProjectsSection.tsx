import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Eye, Github, Search } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import type { Project } from '../../types/portfolio';
import { SectionHeader, SpotlightCard } from '../common/MotionPrimitives';
import { ProjectModal, statusBadgeStyle } from './ProjectModal';

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <section id="projects" className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Featured Work"
          title="Projects & Explorations"
          subtitle="Practical applications and ongoing explorations across Android development, AI assistants, and cybersecurity."
        />

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-accent to-cyan text-white shadow-glow'
                      : 'glass-card text-muted hover:text-ink hover:border-accent/40'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or tech..."
              aria-label="Search projects"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-card text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/60"
            />
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between text-xs font-mono text-muted">
          <span>
            Showing {filteredProjects.length} of {projects.length} projects
          </span>
        </div>

        {/* Project Cards */}
        {filteredProjects.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center text-muted">
            No projects match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                className="h-full"
              >
                <SpotlightCard className="glass-card gradient-border rounded-2xl overflow-hidden flex flex-col group h-full">
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] bg-surface overflow-hidden">
                    <img
                      src={resolveAssetUrl(project.thumbnail_url)}
                      alt={`${project.name} thumbnail`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                    <div className="absolute top-3 right-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-md ${statusBadgeStyle(
                          project.status,
                          true
                        )}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            project.status === 'Completed'
                              ? 'bg-emerald-500'
                              : project.status === 'In Development'
                              ? 'bg-sky-500 animate-pulse'
                              : 'bg-violet-500 animate-pulse'
                          }`}
                        />
                        {project.status}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 flex-1 flex flex-col">
                    <span className="text-xs font-mono uppercase tracking-wider text-cyan-text">
                      {project.category}
                    </span>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-ink group-hover:text-gradient transition-colors">
                      {project.name}
                    </h3>
                    <p className="mt-2.5 text-sm text-muted leading-relaxed flex-1">
                      {project.description}
                    </p>

                    {/* Tech Chips */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md text-xs font-mono bg-surface/90 border border-subtle text-ink/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Card Footer */}
                    <div className="mt-5 pt-4 border-t border-subtle flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-cyan-text transition-colors group/btn"
                      >
                        <Eye className="w-4 h-4 text-accent-text" />
                        <span>View Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                      </button>

                      <div className="flex items-center gap-2">
                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.name} GitHub repository`}
                            className="p-2 rounded-lg border border-subtle text-muted hover:text-ink hover:border-accent/40 transition-colors"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {project.live_url && (
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.name} live demo`}
                            className="p-2 rounded-lg border border-subtle text-muted hover:text-ink hover:border-cyan/40 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
