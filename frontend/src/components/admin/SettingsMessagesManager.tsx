import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Archive,
  Check,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  MailOpen,
  Plus,
  Reply,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { adminApi, authApi, publicApi } from '../../services/api';
import type { ContactMessage, SiteSettings, SocialLink } from '../../types/portfolio';
import { ConfirmDialog } from '../common/Toast';
import { btnPrimary, btnSecondary, ICON_OPTIONS, inputClass, labelClass } from './AdminShared';

export function SettingsSocialManager({
  initialSettings,
  socialLinks,
  onSettingsSaved,
  onSocialChange,
  notify,
}: {
  initialSettings: SiteSettings;
  socialLinks: SocialLink[];
  onSettingsSaved: (s: SiteSettings) => void;
  onSocialChange: (links: SocialLink[]) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [newSocial, setNewSocial] = useState<Omit<SocialLink, 'id'>>({
    platform: '',
    label: '',
    url: '',
    icon: 'Link',
    visible: true,
    order: socialLinks.length + 1,
  });

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const { id: _id, ...payload } = settingsForm;
      const res = await adminApi.updateSettings(payload);
      setSettingsForm(res.site_settings);
      onSettingsSaved(res.site_settings);
      notify('success', 'Site settings saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingResume(true);
      const res = await adminApi.uploadResume(file);
      const updated = {
        ...settingsForm,
        resume_url: res.resume_url,
        resume_filename: res.resume_filename,
      };
      setSettingsForm(updated);
      onSettingsSaved(updated);
      notify('success', `Uploaded resume "${res.resume_filename}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Resume upload failed.');
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleUpdateSocial = async (link: SocialLink) => {
    try {
      const { id, ...payload } = link;
      const res = await adminApi.updateSocialLink(id, payload);
      onSocialChange(socialLinks.map((l) => (l.id === id ? res.social_link : l)));
      notify('success', `Updated ${link.label} link.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleCreateSocial = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminApi.createSocialLink(newSocial);
      onSocialChange([...socialLinks, res.social_link]);
      setNewSocial({
        platform: '',
        label: '',
        url: '',
        icon: 'Link',
        visible: true,
        order: socialLinks.length + 2,
      });
      notify('success', 'Added social link.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Create failed.');
    }
  };

  const handleDeleteSocial = async (id: string) => {
    try {
      await adminApi.deleteSocialLink(id);
      onSocialChange(socialLinks.filter((l) => l.id !== id));
      notify('success', 'Removed social link.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setChangingPw(true);
      await authApi.changePassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      notify('success', 'Admin password updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Password change failed.');
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Resume Upload */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan/15 text-cyan-text">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Resume PDF Management
              </h2>
              <p className="text-xs text-muted">
                Current file: {settingsForm.resume_filename || 'None uploaded'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {settingsForm.resume_url && (
              <a
                href={publicApi.resumeDownloadUrl()}
                download
                className={btnSecondary}
              >
                <Download className="w-4 h-4" />
                <span>Download Current</span>
              </a>
            )}
            <label className={`${btnPrimary} cursor-pointer`}>
              {uploadingResume ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>{uploadingResume ? 'Uploading...' : 'Upload / Replace PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Site Settings */}
      <form onSubmit={handleSaveSettings} className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          SEO, Contact &amp; Display Settings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>SEO Page Title</label>
            <input
              type="text"
              required
              value={settingsForm.seo_title}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, seo_title: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Contact Section Heading</label>
            <input
              type="text"
              required
              value={settingsForm.contact_heading}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, contact_heading: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>SEO Meta Description</label>
          <textarea
            rows={2}
            required
            value={settingsForm.seo_description}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, seo_description: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Contact Section Description</label>
          <textarea
            rows={2}
            required
            value={settingsForm.contact_description}
            onChange={(e) =>
              setSettingsForm({
                ...settingsForm,
                contact_description: e.target.value,
              })
            }
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className={labelClass}>Footer Note / Tagline</label>
            <input
              type="text"
              required
              value={settingsForm.footer_note}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, footer_note: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-3 pt-4 cursor-pointer text-sm text-ink">
            <input
              type="checkbox"
              checked={settingsForm.show_stats}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, show_stats: e.target.checked })
              }
              className="w-4 h-4 accent-[#8B5CF6]"
            />
            <span>Display configured statistics in About section</span>
          </label>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={savingSettings} className={btnPrimary}>
            {savingSettings ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Site Settings</span>
          </button>
        </div>
      </form>

      {/* Social Media Links */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Social Media Links
        </h2>
        <div className="space-y-3">
          {socialLinks.map((link) => (
            <div
              key={link.id}
              className="p-4 rounded-xl bg-surface/60 border border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <input
                type="text"
                value={link.label}
                onChange={(e) =>
                  onSocialChange(
                    socialLinks.map((l) =>
                      l.id === link.id ? { ...l, label: e.target.value } : l
                    )
                  )
                }
                className={`${inputClass} md:col-span-3`}
              />
              <input
                type="text"
                placeholder="https://... or mailto:..."
                value={link.url}
                onChange={(e) =>
                  onSocialChange(
                    socialLinks.map((l) =>
                      l.id === link.id ? { ...l, url: e.target.value } : l
                    )
                  )
                }
                className={`${inputClass} md:col-span-5`}
              />
              <label className="flex items-center gap-2 text-xs text-muted md:col-span-2">
                <input
                  type="checkbox"
                  checked={link.visible}
                  onChange={(e) =>
                    onSocialChange(
                      socialLinks.map((l) =>
                        l.id === link.id ? { ...l, visible: e.target.checked } : l
                      )
                    )
                  }
                  className="accent-[#8B5CF6]"
                />
                Visible
              </label>
              <div className="flex items-center justify-end gap-2 md:col-span-2">
                <button
                  type="button"
                  onClick={() => handleUpdateSocial(link)}
                  className="px-3 py-2 rounded-lg text-xs font-medium bg-accent/20 text-accent-text hover:bg-accent/30"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSocial(link.id)}
                  className="p-2 rounded-lg text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateSocial}
          className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-2">
            <label className={labelClass}>Platform</label>
            <input
              type="text"
              required
              placeholder="x / youtube"
              value={newSocial.platform}
              onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-3">
            <label className={labelClass}>Label</label>
            <input
              type="text"
              required
              placeholder="GitHub"
              value={newSocial.label}
              onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-3">
            <label className={labelClass}>URL</label>
            <input
              type="text"
              placeholder="https://..."
              value={newSocial.url}
              onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Icon</label>
            <select
              value={newSocial.icon}
              onChange={(e) => setNewSocial({ ...newSocial, icon: e.target.value })}
              className={inputClass}
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className={`${btnPrimary} md:col-span-2`}>
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      </div>

      {/* Password Change */}
      <form onSubmit={handlePasswordChange} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-accent-text" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Change Admin Password
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Current Password</label>
            <input
              type="password"
              required
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={changingPw} className={btnSecondary}>
            {changingPw && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Update Password</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function MessagesManager({
  messages,
  onChange,
  notify,
}: {
  messages: ContactMessage[];
  onChange: (next: ContactMessage[]) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const filtered =
    filter === 'all' ? messages : messages.filter((m) => m.status === filter);

  const openReplyBox = (msg: ContactMessage) => {
    if (replyingId === msg.id) {
      setReplyingId(null);
      return;
    }
    setReplyingId(msg.id);
    setReplySubject(
      msg.subject.toLowerCase().startsWith('re:') ? msg.subject : `Re: ${msg.subject}`
    );
    setReplyBody('');
  };

  const handleSendReply = async (e: FormEvent, msg: ContactMessage) => {
    e.preventDefault();
    if (!replySubject.trim() || !replyBody.trim()) {
      notify('error', 'Please enter both reply subject and message.');
      return;
    }
    try {
      setSendingReply(true);
      const res = await adminApi.replyToMessage(msg.id, {
        subject: replySubject.trim(),
        message: replyBody.trim(),
      });
      onChange(messages.map((m) => (m.id === msg.id ? res.message : m)));
      setReplyingId(null);
      setReplyBody('');
      if (res.email_sent) {
        notify('success', `Reply sent to ${msg.email} and saved.`);
      } else {
        notify(
          'info',
          `Reply saved in history. ${res.delivery_note} Use "Open in Mail App" to send via your email client.`
        );
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to send reply.');
    } finally {
      setSendingReply(false);
    }
  };

  const buildMailtoHref = (msg: ContactMessage) => {
    const subj = encodeURIComponent(replySubject || `Re: ${msg.subject}`);
    const body = encodeURIComponent(
      replyBody
        ? `Hi ${msg.name},\n\n${replyBody}\n\nBest regards,\nThowfeek.N`
        : `Hi ${msg.name},\n\n`
    );
    return `mailto:${msg.email}?subject=${subj}&body=${body}`;
  };

  const updateStatus = async (
    msg: ContactMessage,
    status: 'unread' | 'read' | 'archived'
  ) => {
    try {
      const res = await adminApi.updateMessageStatus(msg.id, status);
      onChange(messages.map((m) => (m.id === msg.id ? res.message : m)));
      notify('success', `Message marked as ${status}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteMessage(deleteTarget.id);
      onChange(messages.filter((m) => m.id !== deleteTarget.id));
      notify('success', 'Message deleted.');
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
            Contact Messages
          </h2>
          <p className="text-sm text-muted">
            View, reply to, archive, or delete messages submitted from your portfolio.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'unread', 'read', 'archived'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
                filter === tab
                  ? 'bg-gradient-to-r from-accent to-cyan text-white'
                  : 'glass-card text-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-muted">
          No messages in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className={`glass-card rounded-2xl p-5 sm:p-6 space-y-4 border ${
                msg.status === 'unread'
                  ? 'border-cyan/40'
                  : 'border-[var(--border-subtle)]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display font-semibold text-base text-ink">
                      {msg.subject}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase ${
                        msg.status === 'unread'
                          ? 'bg-cyan/15 text-cyan-text'
                          : msg.status === 'archived'
                          ? 'bg-[var(--hover-surface)] text-muted'
                          : 'bg-[var(--status-success-bg)] text-[var(--status-success-fg)]'
                      }`}
                    >
                      {msg.status}
                    </span>
                    {msg.replies && msg.replies.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-accent/15 text-accent-text">
                        {msg.replies.length} {msg.replies.length === 1 ? 'reply' : 'replies'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted mt-1">
                    From <span className="text-ink font-medium">{msg.name}</span> (
                    <a href={`mailto:${msg.email}`} className="text-cyan-text hover:underline">
                      {msg.email}
                    </a>
                    ) · {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => openReplyBox(msg)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      replyingId === msg.id
                        ? 'bg-accent text-white'
                        : 'bg-accent/15 text-accent-text hover:bg-accent/25'
                    }`}
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </button>
                  {msg.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(msg, 'read')}
                      title="Mark as read"
                      className="p-2 rounded-lg text-[var(--status-success-fg)] hover:bg-[var(--status-success-bg)]"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {msg.status === 'read' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(msg, 'unread')}
                      title="Mark as unread"
                      className="p-2 rounded-lg text-cyan-text hover:bg-cyan/10"
                    >
                      <MailOpen className="w-4 h-4" />
                    </button>
                  )}
                  {msg.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(msg, 'archived')}
                      title="Archive"
                      className="p-2 rounded-lg text-muted hover:text-ink hover:bg-[var(--hover-surface)]"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    title="Delete"
                    className="p-2 rounded-lg text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-ink/90 whitespace-pre-wrap leading-relaxed bg-surface/60 rounded-xl p-4 border border-[var(--border-subtle)]">
                {msg.message}
              </p>

              {/* Inline Reply Composer */}
              {replyingId === msg.id && (
                <form
                  onSubmit={(e) => handleSendReply(e, msg)}
                  className="p-4 sm:p-5 rounded-xl bg-surface/80 border border-accent/30 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-cyan-text">
                      Reply to {msg.name} ({msg.email})
                    </span>
                    <button
                      type="button"
                      onClick={() => setReplyingId(null)}
                      aria-label="Close reply box"
                      className="text-muted hover:text-ink"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className={labelClass}>Subject</label>
                    <input
                      type="text"
                      required
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Your Reply</label>
                    <textarea
                      rows={4}
                      required
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={`Write your reply to ${msg.name}...`}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <a
                      href={buildMailtoHref(msg)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-text hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Mail App</span>
                    </a>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingId(null)}
                        className={btnSecondary}
                      >
                        Cancel
                      </button>
                      <button type="submit" disabled={sendingReply} className={btnPrimary}>
                        {sendingReply ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>{sendingReply ? 'Sending...' : 'Send Reply'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Saved Replies History */}
              {msg.replies && msg.replies.length > 0 && (
                <div className="space-y-2.5 pl-4 border-l-2 border-accent/40">
                  <p className="text-xs font-mono uppercase tracking-wider text-muted">
                    Reply History
                  </p>
                  {msg.replies.map((r, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-3.5 rounded-xl bg-surface/50 border border-[var(--border-subtle)] space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-ink">{r.subject}</span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono text-[10px] uppercase ${
                              r.sent_via_smtp
                                ? 'bg-[var(--status-success-bg)] text-[var(--status-success-fg)]'
                                : 'bg-accent/15 text-accent-text'
                            }`}
                          >
                            {r.sent_via_smtp ? 'Emailed via SMTP' : 'Saved locally'}
                          </span>
                          <span className="text-muted">
                            {new Date(r.sent_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted whitespace-pre-wrap">{r.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Permanently delete the message from "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
