export interface StatItem {
  label: string;
  value: string;
  suffix?: string;
}

export interface InterestItem {
  title: string;
  description?: string;
  icon: string;
}

export interface Profile {
  id?: string;
  brand_name: string;
  full_name: string;
  availability_badge: string;
  hero_greeting: string;
  titles: string[];
  hero_description: string;
  tagline: string;
  about_heading: string;
  about_paragraphs: string[];
  highlights: string[];
  technical_interests: string[];
  career_objective: string;
  location: string;
  email: string;
  venture_name?: string;
  stats: StatItem[];
  interests: InterestItem[];
  profile_image_url?: string;
}

export type SkillCategory =
  | 'Programming'
  | 'Frontend'
  | 'Android'
  | 'Backend'
  | 'Database'
  | 'Tools'
  | 'Other';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  proficiency: number | null;
  description?: string;
  order: number;
}

export type ProjectStatus = 'Completed' | 'In Development' | 'Learning / Ongoing';

export interface Project {
  id: string;
  name: string;
  slug: string;
  status: ProjectStatus;
  category: string;
  description: string;
  detailed_description?: string;
  technologies: string[];
  highlights: string[];
  thumbnail_url?: string;
  github_url?: string;
  live_url?: string;
  featured: boolean;
  order: number;
}

export interface Activity {
  id: string;
  title: string;
  category: string;
  description: string;
  date_label?: string;
  icon: string;
  order: number;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  specialization?: string;
  location: string;
  status: string;
  period?: string;
  description?: string;
  order: number;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  visible: boolean;
  order: number;
}

export interface SiteSettings {
  id?: string;
  seo_title: string;
  seo_description: string;
  contact_heading: string;
  contact_description: string;
  footer_note: string;
  show_stats: boolean;
  resume_url?: string;
  resume_filename?: string;
}

export interface PortfolioData {
  profile: Profile;
  site_settings: SiteSettings;
  skills: Skill[];
  projects: Project[];
  activities: Activity[];
  education: Education[];
  social_links: SocialLink[];
}

export interface ContactReply {
  subject: string;
  message: string;
  sent_via_smtp: boolean;
  delivery_note?: string;
  replied_by?: string;
  sent_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  replies?: ContactReply[];
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}

export interface AdminOverview {
  counts: {
    projects: number;
    skills: number;
    activities: number;
    education: number;
    total_messages: number;
    unread_messages: number;
    archived_messages: number;
  };
  projects_by_status: Record<string, number>;
  recent_messages: ContactMessage[];
}
