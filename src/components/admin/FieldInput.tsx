'use client';

import { useId, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';
import type { Field } from './config';

export type Value = string | number | boolean | string[] | null;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function ImageInput({
  value, onChange, folder,
}: { value: string; onChange: (v: string) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(file: File) {
    setError('');
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.');
    if (file.size > MAX_IMAGE_BYTES) return setError('Image is larger than 5 MB.');
    setBusy(true);
    const supabase = createBrowserSupabase();
    const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    const path = `${folder}/${Date.now()}-${safe}`;
    const { error: upErr } = await supabase.storage.from('media').upload(path, file, {
      contentType: file.type,
    });
    if (upErr) {
      setError(upErr.message);
    } else {
      onChange(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
    }
    setBusy(false);
  }

  return (
    <div>
      <div className="image-field">
        {value && <img src={value} alt="Preview" />}
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = '';
          }}
        />
        {value && (
          <button type="button" className="btn btn-ghost small" onClick={() => onChange('')}>
            Remove
          </button>
        )}
      </div>
      {busy && <p className="help">Uploading…</p>}
      {error && <p className="help" style={{ color: '#b3261e' }}>{error}</p>}
    </div>
  );
}

function ImagesInput({
  value, onChange, folder,
}: { value: string[]; onChange: (v: string[]) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(files: File[]) {
    setError('');
    setBusy(true);
    const supabase = createBrowserSupabase();
    const added: string[] = [];
    const problems: string[] = [];
    let seq = 0;
    for (const file of files) {
      if (!file.type.startsWith('image/')) { problems.push(`${file.name}: not an image`); continue; }
      if (file.size > MAX_IMAGE_BYTES) { problems.push(`${file.name}: larger than 5 MB`); continue; }
      const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
      const path = `${folder}/${Date.now()}-${seq++}-${safe}`;
      const { error: upErr } = await supabase.storage.from('media').upload(path, file, {
        contentType: file.type,
      });
      if (upErr) { problems.push(`${file.name}: ${upErr.message}`); continue; }
      added.push(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
    }
    if (added.length) onChange([...value, ...added]);
    if (problems.length) setError(`Could not add: ${problems.join('; ')}`);
    setBusy(false);
  }

  function move(i: number, dir: -1 | 1) {
    const next = [...value];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  }

  return (
    <div>
      {value.length > 0 && (
        <div className="gallery-edit">
          {value.map((url, i) => (
            <div className="gallery-edit-item" key={url}>
              <img src={url} alt={`Photo ${i + 1}`} />
              <div className="gallery-edit-actions">
                <button type="button" className="btn btn-ghost small" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier">←</button>
                <button type="button" className="btn btn-ghost small" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move later">→</button>
                <button type="button" className="btn btn-danger small" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        multiple
        disabled={busy}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (files.length) void upload(files);
        }}
      />
      {busy && <p className="help">Uploading…</p>}
      {error && <p className="help" style={{ color: '#b3261e' }}>{error}</p>}
      <p className="help">Photos are saved with the item when you press Save.</p>
    </div>
  );
}

export default function FieldInput({
  field, value, onChange, imageFolder = 'misc',
}: {
  field: Field;
  value: Value;
  onChange: (name: string, value: Value) => void;
  imageFolder?: string;
}) {
  const id = useId();
  const set = (v: Value) => onChange(field.name, v);
  const str = value == null || Array.isArray(value) ? '' : String(value);
  const cls = `field${field.wide ? ' wide' : ''}${field.type === 'checkbox' ? ' check wide' : ''}`;

  return (
    <div className={cls}>
      {field.type === 'checkbox' ? (
        <label>
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} />
          {field.label}
        </label>
      ) : (
        <>
          <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>
          {field.type === 'textarea' ? (
            <textarea id={id} rows={field.rows ?? 4} required={field.required} value={str}
              onChange={(e) => set(e.target.value)} />
          ) : field.type === 'select' ? (
            <select id={id} required={field.required} value={str} onChange={(e) => set(e.target.value)}>
              {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : field.type === 'images' ? (
            <ImagesInput value={Array.isArray(value) ? value : []} onChange={(v) => set(v)} folder={imageFolder} />
          ) : field.type === 'image' ? (
            <ImageInput value={str} onChange={(v) => set(v)} folder={imageFolder} />
          ) : (
            <input
              id={id}
              type={field.type === 'url' ? 'url' : field.type}
              required={field.required}
              value={str}
              onChange={(e) => set(e.target.value)}
            />
          )}
        </>
      )}
      {field.help && <p className="help">{field.help}</p>}
    </div>
  );
}
