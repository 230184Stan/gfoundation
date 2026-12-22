import { createPublicClient } from './supabase/public';
import { DEFAULT_SETTINGS } from './defaults';
import { todayInPNG } from './format';
import type {
  BannerImage, BannerPage, EventRow, NewsRow, Objective, Partner, Pillar, PageBannerText, Program, SiteSettings, TeamMember,
} from './types';

type Order = { column: string; ascending?: boolean };

async function listPublished<T>(table: string, order: Order[]): Promise<T[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  let query = supabase.from(table).select('*').eq('is_published', true);
  for (const o of order) query = query.order(o.column, { ascending: o.ascending ?? true });
  const { data, error } = await query;
  if (error) {
    console.error(`[data] failed to load ${table}:`, error.message);
    return [];
  }
  return (data ?? []) as T[];
}

export async function getSettings(): Promise<SiteSettings> {
  const settings: SiteSettings = structuredClone(DEFAULT_SETTINGS);
  const supabase = createPublicClient();
  if (!supabase) return settings;

  const { data, error } = await supabase.from('site_settings').select('key, value');
  if (error) {
    console.error('[data] failed to load site_settings:', error.message);
    return settings;
  }
  for (const row of data ?? []) {
    const key = row.key as keyof SiteSettings;
    if (key in settings) {
      settings[key] = { ...settings[key], ...(row.value as object) } as never;
    }
  }
  return settings;
}

export const getPillars = () =>
  listPublished<Pillar>('pillars', [{ column: 'sort_order' }, { column: 'created_at' }]);

export const getPrograms = () =>
  listPublished<Program>('programs', [{ column: 'sort_order' }, { column: 'created_at' }]);

export const getNews = () =>
  listPublished<NewsRow>('news', [
    { column: 'published_on', ascending: false },
    { column: 'created_at', ascending: false },
  ]);

export const getTeam = () =>
  listPublished<TeamMember>('team_members', [{ column: 'sort_order' }, { column: 'created_at' }]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getTeamMember(id: string): Promise<TeamMember | null> {
  if (!UUID.test(id)) return null;
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle();
  if (error) {
    console.error('[data] failed to load team member:', error.message);
    return null;
  }
  return (data as TeamMember | null) ?? null;
}

/** Upcoming = today or later (soonest first). Past = earlier (most recent first). */
export async function getEvents(): Promise<{ upcoming: EventRow[]; past: EventRow[] }> {
  const all = await listPublished<EventRow>('events', [{ column: 'event_date' }]);
  const today = todayInPNG();
  // A multi-day program stays "upcoming" until its last day has passed.
  const lastDay = (e: EventRow) => (e.end_date && e.end_date > e.event_date ? e.end_date : e.event_date);
  return {
    upcoming: all.filter((e) => lastDay(e) >= today),
    past: all.filter((e) => lastDay(e) < today).reverse(),
  };
}

/** Every banner slideshow changes slide every 10 seconds. */
const BANNER_SECONDS = 10;

export const getBannerImages = () =>
  listPublished<BannerImage>('banner_images', [{ column: 'sort_order' }, { column: 'created_at' }]);

/** Slideshow images, seconds-per-slide and (for inner pages) the banner wording for one page. */
export async function getBanner(page: BannerPage): Promise<{
  images: string[];
  interval: number;
  text: PageBannerText | null;
}> {
  const [settings, rows] = await Promise.all([getSettings(), getBannerImages()]);
  return {
    images: rows.filter((r) => r.page_key === page).map((r) => r.image_url),
    interval: BANNER_SECONDS,
    text: page === 'home' ? null : settings[`banner_${page}` as const],
  };
}

export const getPartners = () =>
  listPublished<Partner>('partners', [{ column: 'sort_order' }, { column: 'created_at' }]);

export const getObjectives = () =>
  listPublished<Objective>('objectives', [{ column: 'sort_order' }, { column: 'created_at' }]);
