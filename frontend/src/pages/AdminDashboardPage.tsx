import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Activity as ActivityIcon,
  ArrowUpRight,
  Code2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { ActivitiesManager, EducationManager } from '../components/admin/ExperienceEducationManager';
import { ProfileEditor } from '../components/admin/ProfileEditor';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { MessagesManager, SettingsSocialManager } from '../components/admin/SettingsMessagesManager';
import { SkillsManager } from '../components/admin/SkillsManager';
import { AmbientBackdrop, LoadingScreen } from '../components/common/MotionPrimitives';
import { ToastContainer, type ToastItem } from '../components/common/Toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { adminApi } from '../services/api';
import type {
  Activity,
  AdminOverview,
  ContactMessage,
  Education,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SocialLink,
} from '../types/portfolio';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'skills'
  | 'projects'
  | 'activities'
  | 'education'
  | 'messages'
  | 'settings';

const SIDEBAR_TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: UserCircle2 },
  { id: 'skills', label: 'Technical Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'activities', label: 'Activities', icon: ActivityIcon },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Social & Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { admin, loading: authLoading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const notify = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      setLoadingData(true);
      const [ov, pr, sk, pj, ac, ed, sl, st, ms] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getProfile(),
        adminApi.listSkills(),
        adminApi.listProjects(),
        adminApi.listActivities(),
        adminApi.listEducation(),
        adminApi.listSocialLinks(),
        adminApi.getSettings(),
        adminApi.listMessages(),
      ]);
      setOverview(ov);
      setProfile(pr.profile);
      setSkills(sk.skills);
      setProjects(pj.projects);
      setActivities(ac.activities);
      setEducation(ed.education);
      setSocialLinks(sl.social_links);
      setSiteSettings(st.site_settings);
      setMessages(ms.messages);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    if (admin) {
      loadAll();
    }
  }, [admin, loadAll]);

  if (authLoading) return <LoadingScreen />;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-void text-ink relative">
      <AmbientBackdrop />

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 shrink-0 border-r border-subtle bg-card lg:bg-surface/95 backdrop-blur-xl flex flex-col transition-transform duration-200 shadow-2xl lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-cyan flex items-center justify-center font-display font-bold text-xs text-white">
              TN
            </span>
            <div>
              <div className="font-display font-bold text-sm text-ink">THOWFEEK.N</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-text">
                Admin CMS
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin menu"
            className="lg:hidden p-1.5 rounded-lg text-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {SIDEBAR_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-accent/20 to-cyan/15 text-ink border border-accent/30'
                    : 'text-muted hover:text-ink hover:bg-[var(--hover-surface)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-cyan-text' : ''}`} />
                  <span>{tab.label}</span>
                </span>
                {tab.id === 'messages' && unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-cyan/20 text-cyan-text">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-subtle space-y-2.5">
          <div className="px-2">
            <p className="text-xs font-medium text-ink truncate">{admin.name}</p>
            <p className="text-[11px] font-mono text-muted truncate">{admin.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-card hover:border-cyan/40 text-ink"
            >
              <span>View Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 rounded-xl border border-[var(--status-danger-border)] text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-[var(--border-subtle)] bg-void/80 backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl border border-[var(--border-subtle)] text-ink"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-ink">
              {SIDEBAR_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              title="Refresh data"
              className="p-2.5 rounded-xl border border-[var(--border-subtle)] text-muted hover:text-ink"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2.5 rounded-xl border border-[var(--border-subtle)] text-muted hover:text-ink"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {loadingData && !overview ? (
            <div className="glass-card rounded-2xl p-12 text-center text-muted">
              Loading dashboard data from MongoDB...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && overview && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="glass-card gradient-border rounded-2xl p-5">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        Projects
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-ink">
                        {projects.length}
                      </p>
                    </div>
                    <div className="glass-card gradient-border rounded-2xl p-5">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        Technical Skills
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-ink">
                        {skills.length}
                      </p>
                    </div>
                    <div className="glass-card gradient-border rounded-2xl p-5">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        Activities
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-ink">
                        {activities.length}
                      </p>
                    </div>
                    <div className="glass-card gradient-border rounded-2xl p-5">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        Contact Messages
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-cyan-text">
                        {messages.length}
                        <span className="text-xs font-mono text-muted ml-2">
                          ({unreadCount} unread)
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Project Status Breakdown */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass-card rounded-2xl p-6 space-y-4">
                      <h2 className="font-display text-lg font-semibold text-ink">
                        Project Status Breakdown
                      </h2>
                      <div className="space-y-3">
                        {Object.entries(overview.projects_by_status).map(([st, count]) => (
                          <div
                            key={st}
                            className="flex items-center justify-between p-3 rounded-xl bg-surface/70 border border-subtle"
                          >
                            <span className="text-sm text-ink">{st}</span>
                            <span className="font-mono text-sm font-semibold text-cyan-text">
                              {count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-semibold text-ink">
                          Recent Contact Messages
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('messages')}
                          className="text-xs font-mono text-cyan-text hover:underline"
                        >
                          View All
                        </button>
                      </div>
                      {messages.length === 0 ? (
                        <p className="text-sm text-muted">No contact messages yet.</p>
                      ) : (
                        <div className="space-y-2.5">
                          {messages.slice(0, 4).map((msg) => (
                            <div
                              key={msg.id}
                              className="p-3 rounded-xl bg-surface/70 border border-subtle flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-ink truncate">
                                  {msg.subject}
                                </p>
                                <p className="text-xs text-muted truncate">
                                  {msg.name} · {msg.email}
                                </p>
                              </div>
                              <span className="text-[11px] font-mono uppercase text-cyan-text shrink-0">
                                {msg.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && profile && (
                <ProfileEditor
                  initialProfile={profile}
                  onSaved={setProfile}
                  notify={notify}
                />
              )}

              {activeTab === 'skills' && (
                <SkillsManager
                  skills={skills}
                  onChange={setSkills}
                  notify={notify}
                />
              )}

              {activeTab === 'projects' && (
                <ProjectsManager
                  projects={projects}
                  onChange={setProjects}
                  notify={notify}
                />
              )}

              {activeTab === 'activities' && (
                <ActivitiesManager
                  activities={activities}
                  onChange={setActivities}
                  notify={notify}
                />
              )}

              {activeTab === 'education' && (
                <EducationManager
                  education={education}
                  onChange={setEducation}
                  notify={notify}
                />
              )}

              {activeTab === 'messages' && (
                <MessagesManager
                  messages={messages}
                  onChange={setMessages}
                  notify={notify}
                />
              )}

              {activeTab === 'settings' && siteSettings && (
                <SettingsSocialManager
                  initialSettings={siteSettings}
                  socialLinks={socialLinks}
                  onSettingsSaved={setSiteSettings}
                  onSocialChange={setSocialLinks}
                  notify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
