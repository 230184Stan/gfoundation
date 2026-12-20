export type Pillar = {
  id: string;
  icon: string;
  icon_url: string | null;
  title: string;
  description: string;
  sort_order: number;
  is_published: boolean;
};

export type Program = {
  id: string;
  title: string;
  description: string;
  image_urls: string[];
  sort_order: number;
  is_published: boolean;
};

export const EVENT_BADGES = [
  'workshop',
  'outreach',
  'seminar',
  'donation',
  'launch',
  'service',
  'training',
  'awareness',
  'meeting',
] as const;
export type EventBadge = (typeof EVENT_BADGES)[number];

export type EventRow = {
  id: string;
  title: string;
  description: string;
  event_date: string; // YYYY-MM-DD (start date)
  end_date: string | null; // YYYY-MM-DD, for programs that run over several days
  badge: EventBadge;
  location: string | null;
  time_label: string | null;
  stakeholders: string | null;
  outcome: string | null;
  image_urls: string[];
  is_published: boolean;
};

export type NewsRow = {
  id: string;
  title: string;
  body: string;
  tag: string;
  published_on: string; // YYYY-MM-DD
  date_label: string | null;
  source_url: string | null;
  source_label: string | null;
  image_url: string | null;
  image_urls: string[];
  is_published: boolean;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  photo_url: string | null;
  group_name: TeamGroup;
  bio: string | null;
  expertise: string | null;
  contact_email: string | null;
  link_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type GeneralSettings = {
  org_name: string;
  representative: string;
  email: string;
  phone: string;
  location: string;
  facebook_url: string;
};
export type HomeSettings = {
  eyebrow: string;
  title: string;
  subtitle: string;
  mission_quote: string;
};
export type AboutSettings = {
  vision: string;
  mission: string;
  location_text: string;
};
export type PartnersSettings = { text: string };

export type PageBannerText = { title: string; subtitle: string };
export type BannerOptions = { interval: string };

export type SiteSettings = {
  general: GeneralSettings;
  home: HomeSettings;
  about: AboutSettings;
  partners: PartnersSettings;
  banner_about: PageBannerText;
  banner_programs: PageBannerText;
  banner_news: PageBannerText;
  banner_contact: PageBannerText;
  banner_options: BannerOptions;
};

export const BANNER_PAGES = ['home', 'about', 'programs', 'news', 'contact'] as const;
export type BannerPage = (typeof BANNER_PAGES)[number];

export type BannerImage = {
  id: string;
  page_key: BannerPage;
  image_url: string;
  sort_order: number;
  is_published: boolean;
};

export type Partner = {
  id: string;
  name: string;
  kind: 'organization' | 'individual';
  about: string | null;
  logo_url: string | null;
  website_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export type TeamGroup = 'executive' | 'training' | 'donation_awareness';

export const TEAM_GROUP_LABELS: Record<TeamGroup, string> = {
  executive: 'Executive Team',
  training: 'Training Committee',
  donation_awareness: 'Donation Drive & Awareness Committee',
};

export type Objective = {
  id: string;
  title: string;
  description: string;
  image_urls: string[];
  sort_order: number;
  is_published: boolean;
};
