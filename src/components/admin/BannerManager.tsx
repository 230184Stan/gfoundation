'use client';

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { revalidateSite } from '@/app/admin/actions';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import type { BannerImage, BannerPage, PageBannerText } from '@/lib/types';
import FieldInput, { type Value } from './FieldInput';
import { BANNER_TEXT_FIELDS } from './config';

const PAGES: { id: BannerPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'programs', label: 'Programs' },
  { id: 'news', label: 'News' },
  { id: 'contact', label: 'Contact' },
];

const INTERVALS = [3, 4, 5, 6, 8, 10, 15];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PUBLIC_MARKER = '/object/public/media/';

type Msg = { kind: 'ok' | 'error'; text: string } | null;

/* ---------- Banner wording (inner pages) ---------- */
function BannerText({ page }: { page: Exclude<BannerPage, 'home'> }) {
  const supabase = useMemo(() => createBrowserSupabase(), []);
  const key = `banner_${page}` as const;
  const [values, setValues] = useState<PageBannerText | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  useEffect(() => {
    void (async () => {
      const { data, error } = await supabase.from('site_settings').select('value').eq('key', key).maybeSingle();
      if (error) return setMsg({ kind: 'error', text: error.message });
      setValues({ ...DEFAULT_SETTINGS[key], ...((data?.value as Partial<PageBannerText>) ?? {}) });
    })();
  }, [supabase, key]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!values) return;
    setBusy(true);
    setMsg(null);
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key, value: values, updated_at: new Date().toISOString() });
    if (error) setMsg({ kind: 'error', text: error.message });
    else {
      await revalidateSite();
      setMsg({ kind: 'ok', text: 'Saved. The change is live on the website.' });
    }
    setBusy(false);
  }

  return (
    <div className="settings-group">
      <h3>Banner wording</h3>
      {!values ? (
        <p className="empty-state">Loading…</p>
      ) : (
        <form className="admin-form" onSubmit={onSave}>
          {BANNER_TEXT_FIELDS.map((f) => (
            <FieldInput
              key={f.name}
              field={f}
              value={values[f.name as keyof PageBannerText] ?? ''}
              onChange={(name, v: Value) => setValues((p) => ({ ...p!, [name]: String(v ?? '') }))}
            />
          ))}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary small" disabled={busy}>
              {busy ? 'Saving…' : 'Save wording'}
            </button>
            {msg && <span className={`notice ${msg.kind}`} style={{ margin: 0 }}>{msg.text}</span>}
          </div>
        </form>
      )}
    </div>
  );
}

/* ---------- Slideshow images for one page ---------- */
function Slideshow({ page }: { page: BannerPage }) {
  const supabase = useMemo(() => createBrowserSupabase(), []);
  const [rows, setRows] = useState<BannerImage[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('banner_images')
      .select('*')
      .eq('page_key', page)
      .order('sort_order')
      .order('created_at');
    if (error) {
      setMsg({
        kind: 'error',
        text: /banner_images/.test(error.message)
          ? 'The banner_images table is missing. Run supabase/banners.sql in the Supabase SQL Editor first.'
          : error.message,
      });
      setRows([]);
    } else {
      setRows((data ?? []) as BannerImage[]);
    }
  }, [supabase, page]);

  useEffect(() => {
    setRows(null);
    setMsg(null);
    void load();
  }, [load]);

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0 || !rows) return;

    setBusy(true);
    setMsg(null);
    let nextOrder = Math.max(0, ...rows.map((r) => r.sort_order)) + 10;
    let added = 0;
    let seq = 0;
    const problems: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        problems.push(`${file.name}: not an image`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        problems.push(`${file.name}: larger than 5 MB`);
        continue;
      }
      const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
      const path = `banners/${page}/${Date.now()}-${seq++}-${safe}`;
      const { error: upErr } = await supabase.storage.from('media').upload(path, file, {
        contentType: file.type,
      });
      if (upErr) {
        problems.push(`${file.name}: ${upErr.message}`);
        continue;
      }
      const url = supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
      const { error: insErr } = await supabase
        .from('banner_images')
        .insert({ page_key: page, image_url: url, sort_order: nextOrder, is_published: true });
      if (insErr) {
        problems.push(`${file.name}: ${insErr.message}`);
        await supabase.storage.from('media').remove([path]);
        continue;
      }
      nextOrder += 10;
      added += 1;
    }

    if (added > 0) await revalidateSite();
    await load();
    setBusy(false);
    if (problems.length > 0) {
      setMsg({
        kind: 'error',
        text: `${added > 0 ? `${added} added. ` : ''}Could not add: ${problems.join('; ')}`,
      });
    } else {
      setMsg({ kind: 'ok', text: `${added} image${added === 1 ? '' : 's'} added. Live on the website.` });
    }
  }

  async function move(index: number, dir: -1 | 1) {
    if (!rows || !rows[index + dir]) return;
    const next = [...rows];
    [next[index], next[index + dir]] = [next[index + dir], next[index]];
    const changes = next
      .map((r, i) => ({ r, order: (i + 1) * 10 }))
      .filter(({ r, order }) => r.sort_order !== order);
    setBusy(true);
    const results = await Promise.all(
      changes.map(({ r, order }) =>
        supabase.from('banner_images').update({ sort_order: order }).eq('id', r.id),
      ),
    );
    const failed = results.find((x) => x.error);
    if (failed?.error) setMsg({ kind: 'error', text: failed.error.message });
    else {
      await revalidateSite();
      setMsg(null);
    }
    await load();
    setBusy(false);
  }

  async function toggle(row: BannerImage) {
    setBusy(true);
    const { error } = await supabase
      .from('banner_images')
      .update({ is_published: !row.is_published })
      .eq('id', row.id);
    if (error) setMsg({ kind: 'error', text: error.message });
    else {
      await revalidateSite();
      setMsg(null);
    }
    await load();
    setBusy(false);
  }

  async function remove(row: BannerImage) {
    if (!window.confirm('Remove this image from the banner? This cannot be undone.')) return;
    setBusy(true);
    const { error } = await supabase.from('banner_images').delete().eq('id', row.id);
    if (error) {
      setMsg({ kind: 'error', text: error.message });
    } else {
      // Best effort: also free the stored file (the row is already gone either way).
      const at = row.image_url.indexOf(PUBLIC_MARKER);
      if (at !== -1) {
        const path = decodeURIComponent(row.image_url.slice(at + PUBLIC_MARKER.length));
        await supabase.storage.from('media').remove([path]);
      }
      await revalidateSite();
      setMsg({ kind: 'ok', text: 'Image removed.' });
    }
    await load();
    setBusy(false);
  }

  const shown = (rows ?? []).filter((r) => r.is_published).length;

  return (
    <div className="settings-group">
      <h3>Slideshow images</h3>
      <p className="hint" style={{ marginBottom: '1rem' }}>
        {shown === 0 && 'No images yet — the page shows its default banner photo. '}
        {shown === 1 && 'One image shows as a still banner. '}
        {shown > 1 && `${shown} images play as a slideshow, in the order below. `}
        Add two or more to make it change automatically. Wide landscape photos (at least 1600 px across,
        up to 5 MB each) look best.
      </p>

      <div className="banner-upload">
        <label className="btn btn-primary small" style={{ cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.6 : 1 }}>
          {busy ? 'Working…' : '+ Add images'}
          <input type="file" accept="image/*" multiple disabled={busy} onChange={onFiles} style={{ display: 'none' }} />
        </label>
        <span className="help" style={{ margin: 0 }}>You can pick several at once.</span>
      </div>

      {msg && <div className={`notice ${msg.kind}`} role={msg.kind === 'error' ? 'alert' : undefined}>{msg.text}</div>}

      {rows === null ? (
        <p className="empty-state">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="empty-state">No slideshow images for this page yet.</p>
      ) : (
        <div className="banner-grid">
          {rows.map((row, i) => (
            <div className={`banner-card${row.is_published ? '' : ' hidden'}`} key={row.id}>
              <img src={row.image_url} alt={`Slide ${i + 1}`} loading="lazy" />
              <div className="banner-card-bar">
                <span className="num">
                  Slide {i + 1}
                  {!row.is_published && <span className="pill">Hidden</span>}
                </span>
                <div className="banner-card-actions">
                  <button className="btn btn-ghost small" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Move earlier">←</button>
                  <button className="btn btn-ghost small" onClick={() => move(i, 1)} disabled={busy || i === rows.length - 1} aria-label="Move later">→</button>
                  <button className="btn btn-ghost small" onClick={() => toggle(row)} disabled={busy}>
                    {row.is_published ? 'Hide' : 'Show'}
                  </button>
                  <button className="btn btn-danger small" onClick={() => remove(row)} disabled={busy}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Slideshow speed (applies to every page) ---------- */
function SpeedPicker() {
  const supabase = useMemo(() => createBrowserSupabase(), []);
  const [seconds, setSeconds] = useState<string>(DEFAULT_SETTINGS.banner_options.interval);
  const [msg, setMsg] = useState<Msg>(null);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from('site_settings').select('value').eq('key', 'banner_options').maybeSingle();
      const v = (data?.value as { interval?: string } | null)?.interval;
      if (v) setSeconds(String(v));
    })();
  }, [supabase]);

  async function save(next: string) {
    setSeconds(next);
    setMsg(null);
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: 'banner_options', value: { interval: next }, updated_at: new Date().toISOString() });
    if (error) return setMsg({ kind: 'error', text: error.message });
    await revalidateSite();
    setMsg({ kind: 'ok', text: 'Speed saved.' });
  }

  return (
    <div className="admin-form" style={{ marginBottom: '1.5rem' }}>
      <div className="field wide">
        <label htmlFor="banner-speed">Time each slide is shown (all pages)</label>
        <select id="banner-speed" value={seconds} onChange={(e) => void save(e.target.value)}>
          {INTERVALS.map((n) => <option key={n} value={n}>{n} seconds</option>)}
          {!INTERVALS.includes(Number(seconds)) && <option value={seconds}>{seconds} seconds</option>}
        </select>
        {msg && <p className="help" style={{ color: msg.kind === 'error' ? '#b3261e' : undefined }}>{msg.text}</p>}
      </div>
    </div>
  );
}

export default function BannerManager() {
  const [page, setPage] = useState<BannerPage>('home');

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2>Page banners</h2>
          <p className="hint">
            Change the wording and photos at the top of each page. Add several photos to make the banner
            work like a slideshow.
          </p>
        </div>
      </div>

      <SpeedPicker />

      <nav className="banner-page-picker" aria-label="Choose a page">
        {PAGES.map((p) => (
          <button
            key={p.id}
            className={`admin-tab${page === p.id ? ' active' : ''}`}
            onClick={() => setPage(p.id)}
          >
            {p.label}
          </button>
        ))}
      </nav>

      {page === 'home' ? (
        <p className="hint" style={{ marginBottom: '1.5rem' }}>
          The Home banner wording (small heading, big title, subtitle) is edited under <strong>Site text</strong>.
          Its photos are managed here.
        </p>
      ) : (
        <BannerText key={page} page={page} />
      )}

      <Slideshow key={`slides-${page}`} page={page} />
    </section>
  );
}
