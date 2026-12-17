import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit2, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { adminApi, resolveAssetUrl } from '../../services/api';
import type { Project, ProjectStatus } from '../../types/portfolio';
import { statusBadgeStyle } from '../portfolio/ProjectModal';
import { ConfirmDialog } from '../common/Toast';
import { btnPrimary, btnSecondary, inputClass, labelClass } from './AdminShared';

const STATUS_OPTIONS: ProjectStatus[] = [
  'Completed',
  'In Development',
  'Learning / Ongoing',
];

const emptyProject = (): Omit<Project, 'id' | 'slug'> & { slug?: string } => ({
  name: '',
  slug: '',
  status: 'In Development',
  category: 'Full-Stack Development',
  description: '',
  detailed_description: '',
  technologies: [],
  highlights: [],
  thumbnail_url: '',
  github_url: '',
  live_url: '',
  featured: true,
  order: 0,
});

export function ProjectsManager({
  projects,
  onChange,
  notify,
}: {
  projects: Project[];
  onChange: (next: Project[]) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyProject());
  const [techInput, setTechInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...emptyProject(), order: projects.length + 1 });
    setTechInput('');
    setHighlightsInput('');
    setShowForm(true);
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      slug: p.slug,
      status: p.status,
      category: p.category,
      description: p.description,
      detailed_description: p.detailed_description || '',
      technologies: p.technologies,
      highlights: p.highlights || [],
      thumbnail_url: p.thumbnail_url || '',
      github_url: p.github_url || '',
      live_url: p.live_url || '',
      featured: p.featured,
      order: p.order,
    });
    setTechInput(p.technologies.join(', '));
    setHighlightsInput((p.highlights || []).join('\n'));
    setShowForm(true);
  };

  const handleThumbUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingThumb(true);
      const res = await adminApi.uploadProjectThumbnail(file);
      setForm((prev) => ({ ...prev, thumbnail_url: res.thumbnail_url }));
      notify('success', 'Project thumbnail uploaded.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingThumb(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      technologies: techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      highlights: highlightsInput
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean),
    };
    try {
      setSaving(true);
      if (editingId) {
        const res = await adminApi.updateProject(editingId, payload);
        onChange(projects.map((p) => (p.id === editingId ? res.project : p)));
        notify('success', `Updated project "${res.project.name}".`);
      } else {
        const res = await adminApi.createProject(payload);
        onChange([...projects, res.project]);
        notify('success', `Created project "${res.project.name}".`);
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteProject(deleteTarget.id);
      onChange(projects.filter((p) => p.id !== deleteTarget.id));
      notify('success', `Deleted project "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">
            Manage Projects
          </h2>
          <p className="text-sm text-muted">
            Add projects, upload thumbnails, update statuses, and manage GitHub / demo URLs.
          </p>
        </div>
        <button type="button" onClick={startCreate} className={btnPrimary}>
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-card gradient-border rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink">
              {editingId ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-muted hover:text-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-40 aspect-[16/10] rounded-xl overflow-hidden bg-surface border border-[var(--border-subtle)] shrink-0">
              {form.thumbnail_url ? (
                <img
                  src={resolveAssetUrl(form.thumbnail_url)}
                  alt="Thumbnail preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-muted">
                  Default SVG
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className={`${btnSecondary} cursor-pointer`}>
                {uploadingThumb ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 text-cyan-text" />
                )}
                <span>{uploadingThumb ? 'Uploading...' : 'Upload Thumbnail'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleThumbUpload}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-muted">PNG, JPG, WEBP, or SVG up to 5 MB.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Project Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ProjectStatus })
                }
                className={inputClass}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Android Development"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Card Summary Description</label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Detailed Modal / Page Description</label>
            <textarea
              rows={4}
              value={form.detailed_description || ''}
              onChange={(e) =>
                setForm({ ...form, detailed_description: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Technologies (comma-separated)</label>
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="React, Python, MongoDB"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Display Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>GitHub URL (Optional)</label>
              <input
                type="url"
                value={form.github_url || ''}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Live Demo URL (Optional)</label>
              <input
                type="url"
                value={form.live_url || ''}
                onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Key Highlights (one per line)</label>
            <textarea
              rows={3}
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className={btnSecondary}
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingId ? 'Save Project' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map((p) => (
          <div
            key={p.id}
            className="glass-card rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-surface relative">
              <img
                src={resolveAssetUrl(p.thumbnail_url)}
                alt={p.name}
                className="w-full h-full object-cover"
              />
              <span
                className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur-md ${statusBadgeStyle(
                  p.status,
                  true
                )}`}
              >
                {p.status}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-cyan-text">{p.category}</p>
                <h3 className="font-display text-lg font-bold text-ink mt-1">
                  {p.name}
                </h3>
                <p className="text-xs text-muted mt-1.5 line-clamp-3">
                  {p.description}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] text-ink hover:border-accent/40"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--status-danger-border)] text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
