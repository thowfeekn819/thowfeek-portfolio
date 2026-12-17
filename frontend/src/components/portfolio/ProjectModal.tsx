import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import type { Project, ProjectStatus } from '../../types/portfolio';

export function statusBadgeStyle(status: ProjectStatus, overlay = false) {
  if (overlay) {
    switch (status) {
      case 'Completed':
        return 'bg-white/95 text-emerald-700 dark:bg-slate-950/90 dark:text-emerald-400 border-emerald-500/40 shadow-md';
      case 'In Development':
        return 'bg-white/95 text-sky-700 dark:bg-slate-950/90 dark:text-sky-300 border-sky-500/40 shadow-md';
      case 'Learning / Ongoing':
      default:
        return 'bg-white/95 text-violet-700 dark:bg-slate-950/90 dark:text-violet-300 border-violet-500/40 shadow-md';
    }
  }
  switch (status) {
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/35';
    case 'In Development':
      return 'bg-cyan/15 text-cyan-text border-cyan/35';
    case 'Learning / Ongoing':
    default:
      return 'bg-accent/15 text-accent-text border-accent/35';
  }
}

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card gradient-border rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl my-8"
          >
            {/* Thumbnail */}
            <div className="relative aspect-[16/9] bg-surface overflow-hidden">
              <img
                src={resolveAssetUrl(project.thumbnail_url)}
                alt={project.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-text" />
                  {project.category}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${statusBadgeStyle(
                    project.status
                  )}`}
                >
                  {project.status}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-ink"
              >
                {project.name}
              </h3>

              <p className="text-sm sm:text-base text-muted leading-relaxed">
                {project.detailed_description || project.description}
              </p>

              {project.highlights && project.highlights.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-muted">
                    Key Highlights
                  </h4>
                  <ul className="space-y-2">
                    {project.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-ink/90">
                        <CheckCircle2 className="w-4 h-4 text-cyan-text shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-muted mb-2.5">
                  Technologies
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-surface border border-[var(--border-subtle)] text-ink"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium glass-card hover:border-accent/50 text-ink transition-colors"
                    >
                      <Github className="w-4 h-4" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-accent to-cyan text-white"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>

                <Link
                  to={`/projects/${project.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-text hover:underline"
                >
                  <span>Open Full Page</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
