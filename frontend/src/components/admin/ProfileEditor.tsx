import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { adminApi, resolveAssetUrl } from '../../services/api';
import type { Profile } from '../../types/portfolio';
import { btnPrimary, btnSecondary, ICON_OPTIONS, inputClass, labelClass } from './AdminShared';

export function ProfileEditor({
  initialProfile,
  onSaved,
  notify,
}: {
  initialProfile: Profile;
  onSaved: (p: Profile) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [form, setForm] = useState<Profile>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingPhoto(true);
      const res = await adminApi.uploadProfilePhoto(file);
      setForm((prev) => ({ ...prev, profile_image_url: res.profile_image_url }));
      notify('success', 'Profile photograph uploaded.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { id: _id, ...payload } = form;
      const res = await adminApi.updateProfile(payload);
      setForm(res.profile);
      onSaved(res.profile);
      notify('success', 'Profile and Hero settings saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Photo & Core Hero */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          Identity &amp; Profile Photograph
        </h2>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-24 h-28 rounded-2xl overflow-hidden bg-surface border border-[var(--border-subtle)] shrink-0">
            <img
              src={resolveAssetUrl(form.profile_image_url)}
              alt="Profile preview"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2">
            <label className={`${btnSecondary} cursor-pointer`}>
              {uploadingPhoto ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 text-cyan-text" />
              )}
              <span>{uploadingPhoto ? 'Uploading...' : 'Upload Profile Photo'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            <p className="text-xs text-muted">
              PNG, JPG, WEBP, or SVG up to 5 MB. Replaces the hero &amp; about portrait.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Brand Name (Navbar)</label>
            <input
              type="text"
              required
              value={form.brand_name}
              onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Availability Badge</label>
            <input
              type="text"
              required
              value={form.availability_badge}
              onChange={(e) => setForm({ ...form, availability_badge: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Heading</label>
            <input
              type="text"
              required
              value={form.hero_greeting}
              onChange={(e) => setForm({ ...form, hero_greeting: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Contact Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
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
            <label className={labelClass}>Venture / Company Name</label>
            <input
              type="text"
              value={form.venture_name || ''}
              onChange={(e) => setForm({ ...form, venture_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Tagline</label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>
            Animated Professional Titles (one per line)
          </label>
          <textarea
            rows={4}
            value={form.titles.join('\n')}
            onChange={(e) =>
              setForm({
                ...form,
                titles: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Hero Description</label>
          <textarea
            rows={3}
            required
            value={form.hero_description}
            onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* About & Career Objective */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          About Me &amp; Career Objective
        </h2>

        <div>
          <label className={labelClass}>About Section Heading</label>
          <input
            type="text"
            required
            value={form.about_heading}
            onChange={(e) => setForm({ ...form, about_heading: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>About Paragraphs (one paragraph per line)</label>
          <textarea
            rows={6}
            value={form.about_paragraphs.join('\n')}
            onChange={(e) =>
              setForm({
                ...form,
                about_paragraphs: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Personal Highlights (one per line)</label>
            <textarea
              rows={4}
              value={form.highlights.join('\n')}
              onChange={(e) =>
                setForm({
                  ...form,
                  highlights: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Technical Interest Chips (comma-separated)</label>
            <textarea
              rows={4}
              value={form.technical_interests.join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  technical_interests: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Career Objective</label>
          <textarea
            rows={3}
            required
            value={form.career_objective}
            onChange={(e) => setForm({ ...form, career_objective: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Configurable About Statistics */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Configurable Statistics
            </h2>
            <p className="text-xs text-muted">
              Only displayed on the public About section when enabled in Site Settings and non-empty.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                stats: [...form.stats, { label: '', value: '', suffix: '' }],
              })
            }
            className={btnSecondary}
          >
            <Plus className="w-4 h-4" />
            <span>Add Stat</span>
          </button>
        </div>

        {form.stats.length === 0 ? (
          <p className="text-sm text-muted italic">No custom statistics configured.</p>
        ) : (
          <div className="space-y-3">
            {form.stats.map((stat, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <input
                  type="text"
                  placeholder="Label (e.g. Hackathons)"
                  value={stat.label}
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...stat, label: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className={`${inputClass} sm:col-span-5`}
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...stat, value: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className={`${inputClass} sm:col-span-3`}
                />
                <input
                  type="text"
                  placeholder="Suffix (e.g. +)"
                  value={stat.suffix || ''}
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...stat, suffix: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className={`${inputClass} sm:col-span-3`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      stats: form.stats.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove stat"
                  className="p-2.5 rounded-xl text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)] sm:col-span-1 justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interests */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            Interests Cards
          </h2>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                interests: [
                  ...form.interests,
                  { title: '', description: '', icon: 'Sparkles' },
                ],
              })
            }
            className={btnSecondary}
          >
            <Plus className="w-4 h-4" />
            <span>Add Interest</span>
          </button>
        </div>

        <div className="space-y-3">
          {form.interests.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-surface/60 border border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
            >
              <input
                type="text"
                placeholder="Interest Title"
                value={item.title}
                onChange={(e) => {
                  const next = [...form.interests];
                  next[idx] = { ...item, title: e.target.value };
                  setForm({ ...form, interests: next });
                }}
                className={`${inputClass} md:col-span-4`}
              />
              <select
                value={item.icon}
                onChange={(e) => {
                  const next = [...form.interests];
                  next[idx] = { ...item, icon: e.target.value };
                  setForm({ ...form, interests: next });
                }}
                className={`${inputClass} md:col-span-2`}
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Short description"
                value={item.description || ''}
                onChange={(e) => {
                  const next = [...form.interests];
                  next[idx] = { ...item, description: e.target.value };
                  setForm({ ...form, interests: next });
                }}
                className={`${inputClass} md:col-span-5`}
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    interests: form.interests.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove interest"
                className="p-2.5 rounded-xl text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)] md:col-span-1 justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
        </button>
      </div>
    </form>
  );
}
