import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
} from 'lucide-react';
import { AmbientBackdrop, LoadingScreen } from '../components/common/MotionPrimitives';
import { statusBadgeStyle } from '../components/portfolio/ProjectModal';
import { publicApi, resolveAssetUrl } from '../services/api';
import type { Project } from '../types/portfolio';

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await publicApi.getProject(slug);
        if (active) {
          setProject(res.project);
          document.title = `${res.project.name} — THOWFEEK.N`;
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Project not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <LoadingScreen />;

  if (error || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void text-ink px-4">
        <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">Project Not Found</h1>
          <p className="text-sm text-muted">{error || 'This project could not be located.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-cyan text-white text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative py-12 px-4 sm:px-6 lg:px-8">
      <AmbientBackdrop />
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-sm text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <article className="glass-card gradient-border rounded-3xl overflow-hidden">
          <div className="aspect-[16/9] bg-surface">
            <img
              src={resolveAssetUrl(project.thumbnail_url)}
              alt={project.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-text">
                <Layers className="w-4 h-4" />
                {project.category}
              </span>
              <span
                className={`px-3.5 py-1 rounded-full text-xs font-medium border ${statusBadgeStyle(
                  project.status
                )}`}
              >
                {project.status}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
              {project.name}
            </h1>

            <p className="text-base sm:text-lg text-muted leading-relaxed">
              {project.detailed_description || project.description}
            </p>

            {project.highlights && project.highlights.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Highlights
                </h2>
                <ul className="space-y-2.5">
                  {project.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-ink/90">
                      <CheckCircle2 className="w-5 h-5 text-cyan-text shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="font-display text-lg font-semibold text-ink mb-3">
                Technologies Used
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono bg-surface border border-[var(--border-subtle)] text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {(project.github_url || project.live_url) && (
              <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-wrap gap-3">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl glass-card hover:border-accent/50 text-sm font-medium text-ink"
                  >
                    <Github className="w-4 h-4" />
                    <span>View on GitHub</span>
                  </a>
                )}
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-cyan text-white text-sm font-medium"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Live Demo</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
