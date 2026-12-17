import type {
  Activity,
  AdminOverview,
  AdminUser,
  ContactMessage,
  Education,
  PortfolioData,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SocialLink,
} from '../types/portfolio';

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? 'https://thowfeek-portfolio.onrender.com' : '')
).replace(/\/$/, '');
const TOKEN_KEY = 'thowfeek_admin_token';

export function resolveAssetUrl(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const url = `${API_BASE}${path}`;
  let res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  // Retry once on transient cold-start gateway/startup responses for idempotent GET requests
  if (
    (!options.method || options.method.toUpperCase() === 'GET') &&
    (res.status === 502 || res.status === 503 || res.status === 504)
  ) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const errBody = await res.json();
        if (typeof errBody?.detail === 'string') {
          detail = errBody.detail;
        } else if (Array.isArray(errBody?.detail)) {
          detail = errBody.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join(', ');
        }
      }
    } catch {
      // keep default detail
    }
    throw new Error(detail);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'API returned non-JSON response. Please check VITE_API_BASE_URL or backend routing.'
    );
  }

  return res.json() as Promise<T>;
}

// ---------- Public API ----------
export const publicApi = {
  getPortfolio: () => request<PortfolioData>('/api/portfolio'),
  getProject: (idOrSlug: string) =>
    request<{ project: Project }>(`/api/projects/${encodeURIComponent(idOrSlug)}`),
  submitContact: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) =>
    request<{ message: string; email_notified: boolean; contact: ContactMessage }>(
      '/api/contact',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  resumeDownloadUrl: () => `${API_BASE}/api/resume/download`,
};

// ---------- Auth API ----------
export const authApi = {
  login: async (email: string, password: string) => {
    const data = await request<{ access_token: string; admin: AdminUser }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    setStoredToken(data.access_token);
    return data;
  },
  logout: async () => {
    try {
      await request('/api/auth/logout', { method: 'POST' }, true);
    } finally {
      setStoredToken(null);
    }
  },
  me: () => request<{ admin: AdminUser }>('/api/auth/me', {}, true),
  changePassword: (current_password: string, new_password: string) =>
    request<{ message: string }>(
      '/api/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify({ current_password, new_password }),
      },
      true
    ),
};

// ---------- Admin API ----------
export const adminApi = {
  getOverview: () => request<AdminOverview>('/api/admin/overview', {}, true),

  getProfile: () => request<{ profile: Profile }>('/api/admin/profile', {}, true),
  updateProfile: (payload: Omit<Profile, 'id'>) =>
    request<{ profile: Profile }>(
      '/api/admin/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  uploadProfilePhoto: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ profile_image_url: string }>(
      '/api/admin/profile/photo',
      { method: 'POST', body: form },
      true
    );
  },

  listSkills: () => request<{ skills: Skill[] }>('/api/admin/skills', {}, true),
  createSkill: (payload: Omit<Skill, 'id'>) =>
    request<{ skill: Skill }>(
      '/api/admin/skills',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateSkill: (id: string, payload: Omit<Skill, 'id'>) =>
    request<{ skill: Skill }>(
      `/api/admin/skills/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteSkill: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/skills/${id}`, { method: 'DELETE' }, true),

  listProjects: () => request<{ projects: Project[] }>('/api/admin/projects', {}, true),
  createProject: (payload: Omit<Project, 'id' | 'slug'> & { slug?: string }) =>
    request<{ project: Project }>(
      '/api/admin/projects',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateProject: (id: string, payload: Omit<Project, 'id' | 'slug'> & { slug?: string }) =>
    request<{ project: Project }>(
      `/api/admin/projects/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteProject: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/projects/${id}`, { method: 'DELETE' }, true),
  uploadProjectThumbnail: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ thumbnail_url: string }>(
      '/api/admin/projects/thumbnail',
      { method: 'POST', body: form },
      true
    );
  },

  listActivities: () => request<{ activities: Activity[] }>('/api/admin/activities', {}, true),
  createActivity: (payload: Omit<Activity, 'id'>) =>
    request<{ activity: Activity }>(
      '/api/admin/activities',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateActivity: (id: string, payload: Omit<Activity, 'id'>) =>
    request<{ activity: Activity }>(
      `/api/admin/activities/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteActivity: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/activities/${id}`, { method: 'DELETE' }, true),

  listEducation: () => request<{ education: Education[] }>('/api/admin/education', {}, true),
  createEducation: (payload: Omit<Education, 'id'>) =>
    request<{ education: Education }>(
      '/api/admin/education',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateEducation: (id: string, payload: Omit<Education, 'id'>) =>
    request<{ education: Education }>(
      `/api/admin/education/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteEducation: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/education/${id}`, { method: 'DELETE' }, true),

  listSocialLinks: () =>
    request<{ social_links: SocialLink[] }>('/api/admin/social-links', {}, true),
  createSocialLink: (payload: Omit<SocialLink, 'id'>) =>
    request<{ social_link: SocialLink }>(
      '/api/admin/social-links',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateSocialLink: (id: string, payload: Omit<SocialLink, 'id'>) =>
    request<{ social_link: SocialLink }>(
      `/api/admin/social-links/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteSocialLink: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/social-links/${id}`, { method: 'DELETE' }, true),

  getSettings: () => request<{ site_settings: SiteSettings }>('/api/admin/settings', {}, true),
  updateSettings: (payload: Omit<SiteSettings, 'id'>) =>
    request<{ site_settings: SiteSettings }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  uploadResume: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ resume_url: string; resume_filename: string }>(
      '/api/admin/resume',
      { method: 'POST', body: form },
      true
    );
  },

  listMessages: (statusFilter?: string) => {
    const qs = statusFilter ? `?status_filter=${encodeURIComponent(statusFilter)}` : '';
    return request<{ messages: ContactMessage[] }>(`/api/admin/messages${qs}`, {}, true);
  },
  updateMessageStatus: (id: string, status: 'unread' | 'read' | 'archived') =>
    request<{ message: ContactMessage }>(
      `/api/admin/messages/${id}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      true
    ),
  replyToMessage: (id: string, payload: { subject: string; message: string }) =>
    request<{ email_sent: boolean; delivery_note: string; message: ContactMessage }>(
      `/api/admin/messages/${id}/reply`,
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  deleteMessage: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/messages/${id}`, { method: 'DELETE' }, true),
};
