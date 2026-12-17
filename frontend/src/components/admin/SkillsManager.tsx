import { useState, type FormEvent } from 'react';
import { Edit2, Loader2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import type { Skill, SkillCategory } from '../../types/portfolio';
import { DynamicIcon } from '../../utils/icons';
import { ConfirmDialog } from '../common/Toast';
import { btnPrimary, btnSecondary, ICON_OPTIONS, inputClass, labelClass } from './AdminShared';

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Frontend',
  'Android',
  'Backend',
  'Database',
  'Tools',
  'Other',
];

const emptySkill = (): Omit<Skill, 'id'> => ({
  name: '',
  category: 'Programming',
  icon: 'Code2',
  proficiency: null,
  description: '',
  order: 0,
});

export function SkillsManager({
  skills,
  onChange,
  notify,
}: {
  skills: Skill[];
  onChange: (next: Skill[]) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Skill, 'id'>>(emptySkill());
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...emptySkill(), order: skills.length + 1 });
    setShowForm(true);
  };

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      icon: skill.icon,
      proficiency: skill.proficiency,
      description: skill.description || '',
      order: skill.order,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        const res = await adminApi.updateSkill(editingId, form);
        onChange(skills.map((s) => (s.id === editingId ? res.skill : s)));
        notify('success', `Updated skill "${res.skill.name}".`);
      } else {
        const res = await adminApi.createSkill(form);
        onChange([...skills, res.skill]);
        notify('success', `Added skill "${res.skill.name}".`);
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteSkill(deleteTarget.id);
      onChange(skills.filter((s) => s.id !== deleteTarget.id));
      notify('success', `Deleted skill "${deleteTarget.name}".`);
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
            Manage Technical Skills
          </h2>
          <p className="text-sm text-muted">
            Leave proficiency blank to hide percentage indicators on the public portfolio.
          </p>
        </div>
        <button type="button" onClick={startCreate} className={btnPrimary}>
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-card gradient-border rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink">
              {editingId ? 'Edit Skill' : 'New Skill'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-muted hover:text-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelClass}>Skill Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as SkillCategory })
                }
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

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
              <label className={labelClass}>Proficiency % (Optional)</label>
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Blank = hidden"
                value={form.proficiency ?? ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  setForm({
                    ...form,
                    proficiency: raw === '' ? null : Number(raw),
                  });
                }}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label className={labelClass}>Short Description</label>
              <input
                type="text"
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
              <span>{editingId ? 'Save Changes' : 'Create Skill'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-accent/15 text-cyan-text flex items-center justify-center shrink-0">
                <DynamicIcon name={skill.icon} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-ink truncate">{skill.name}</p>
                <p className="text-xs font-mono text-muted">
                  {skill.category}
                  {typeof skill.proficiency === 'number'
                    ? ` · ${skill.proficiency}%`
                    : ' · % hidden'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(skill)}
                aria-label={`Edit ${skill.name}`}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-[var(--hover-surface)]"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(skill)}
                aria-label={`Delete ${skill.name}`}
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
        title="Delete Skill"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from your portfolio?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
