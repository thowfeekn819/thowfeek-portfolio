import { useState, type FormEvent } from 'react';
import { Edit2, Loader2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import type { Activity, Education } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';
import { ConfirmDialog } from '../common/Toast';
import { btnPrimary, btnSecondary, ICON_OPTIONS, inputClass, labelClass } from './AdminShared';

export function ActivitiesManager({
  activities,
  onChange,
  notify,
}: {
  activities: Activity[];
  onChange: (next: Activity[]) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Activity | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<Omit<Activity, 'id'>>({
    title: '',
    category: 'Activity',
    description: '',
    date_label: '',
    icon: 'Compass',
    order: 0,
  });

  const startCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      category: 'Hackathon',
      description: '',
      date_label: '',
      icon: 'Lightbulb',
      order: activities.length + 1,
    });
    setShowForm(true);
  };

  const startEdit = (a: Activity) => {
    setEditingId(a.id);
    setForm({
      title: a.title,
      category: a.category,
      description: a.description,
      date_label: a.date_label || '',
      icon: a.icon,
      order: a.order,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        const res = await adminApi.updateActivity(editingId, form);
        onChange(activities.map((a) => (a.id === editingId ? res.activity : a)));
        notify('success', 'Activity updated.');
      } else {
        const res = await adminApi.createActivity(form);
        onChange([...activities, res.activity]);
        notify('success', 'Activity added.');
      }
      setShowForm(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteActivity(deleteTarget.id);
      onChange(activities.filter((a) => a.id !== deleteTarget.id));
      notify('success', 'Activity removed.');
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
            Manage Activities &amp; Achievements
          </h2>
          <p className="text-sm text-muted">
            Leave date blank if you do not want a date badge displayed.
          </p>
        </div>
        <button type="button" onClick={startCreate} className={btnPrimary}>
          <Plus className="w-4 h-4" />
          <span>Add Activity</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-card gradient-border rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink">
              {editingId ? 'Edit Activity' : 'New Activity'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-muted">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Date Label (Optional)</label>
              <input
                type="text"
                value={form.date_label || ''}
                onChange={(e) => setForm({ ...form, date_label: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Icon</label>
                <select
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className={inputClass}
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Order</label>
                <input
                  type="number"
                  min={0}
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingId ? 'Save Changes' : 'Create Activity'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {activities.map((item) => (
          <div
            key={item.id}
            className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-accent/15 text-cyan-text flex items-center justify-center shrink-0">
                <DynamicIcon name={item.icon} className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-ink">{item.title}</h3>
                  <span className="text-xs font-mono text-accent-text bg-accent/10 px-2 py-0.5 rounded-full">
                    {item.category}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">{item.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-[var(--hover-surface)]"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="p-2 rounded-lg text-muted hover:text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Activity"
        description={`Remove "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export function EducationManager({
  education,
  onChange,
  notify,
}: {
  education: Education[];
  onChange: (next: Education[]) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<Omit<Education, 'id'>>({
    degree: '',
    institution: '',
    specialization: '',
    location: '',
    status: 'Currently Pursuing',
    period: '',
    description: '',
    order: 0,
  });

  const startCreate = () => {
    setEditingId(null);
    setForm({
      degree: '',
      institution: '',
      specialization: '',
      location: '',
      status: 'Currently Pursuing',
      period: '',
      description: '',
      order: education.length + 1,
    });
    setShowForm(true);
  };

  const startEdit = (edu: Education) => {
    setEditingId(edu.id);
    setForm({
      degree: edu.degree,
      institution: edu.institution,
      specialization: edu.specialization || '',
      location: edu.location,
      status: edu.status,
      period: edu.period || '',
      description: edu.description || '',
      order: edu.order,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        const res = await adminApi.updateEducation(editingId, form);
        onChange(education.map((item) => (item.id === editingId ? res.education : item)));
        notify('success', 'Education record updated.');
      } else {
        const res = await adminApi.createEducation(form);
        onChange([...education, res.education]);
        notify('success', 'Education record added.');
      }
      setShowForm(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteEducation(deleteTarget.id);
      onChange(education.filter((e) => e.id !== deleteTarget.id));
      notify('success', 'Education record removed.');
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
            Manage Education
          </h2>
          <p className="text-sm text-muted">
            Add or update your university, degree, specialization, and status.
          </p>
        </div>
        <button type="button" onClick={startCreate} className={btnPrimary}>
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-card gradient-border rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink">
              {editingId ? 'Edit Education' : 'New Education'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-muted">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Degree</label>
              <input
                type="text"
                required
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Institution</label>
              <input
                type="text"
                required
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Specialization</label>
              <input
                type="text"
                value={form.specialization || ''}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <input
                type="text"
                required
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Period (Optional)</label>
              <input
                type="text"
                value={form.period || ''}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingId ? 'Save Changes' : 'Create Education'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {education.map((edu) => (
          <div
            key={edu.id}
            className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display font-bold text-lg text-ink">{edu.degree}</h3>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan/15 text-cyan-text">
                  {edu.status}
                </span>
              </div>
              <p className="text-sm text-accent-text mt-1">{edu.institution}</p>
              <p className="text-xs text-muted mt-1">{edu.location}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(edu)}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-[var(--hover-surface)]"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(edu)}
                className="p-2 rounded-lg text-muted hover:text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education Record"
        description={`Remove "${deleteTarget?.degree}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
