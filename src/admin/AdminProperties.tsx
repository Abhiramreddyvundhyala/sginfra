import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { useStore } from '../store/useStore';
import { Drawer, Modal, useToast } from '../components/overlays';
import { slugify } from '../lib/utils';
import { dbMessage } from '../lib/errors';
import { isHttpUrl, removeStoredFile, uploadPropertyMedia, videoEmbedUrl } from '../lib/media';
import { PROPERTY_TYPES, type Property, type PropertyCategory, type PropertyStatus, type PropertyType } from '../data/types';

const TYPES: PropertyType[] = [...PROPERTY_TYPES];
const STATUSES: PropertyStatus[] = ['Ready', 'Under Construction', 'Upcoming', 'Open Plots'];

const emptyProperty = (): Property => ({
  id: crypto.randomUUID(),
  slug: '',
  name: '',
  category: 'own',
  developerName: '',
  type: 'Open Plots',
  status: 'Upcoming',
  city: '',
  area: '',
  priceFrom: 1000000,
  sizeRange: '',
  configuration: '',
  reraNo: '',
  shortDesc: '',
  description: '',
  amenities: [],
  highlights: [],
  images: [],
  videos: [],
  coverIndex: 0,
  brochureUrl: '',
  mapUrl: '',
  featured: false,
  sold: false,
  published: true,
  createdAt: new Date().toISOString(),
});

const TagInput = ({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
}) => {
  const [draft, setDraft] = useState('');
  const add = () => {
    const t = draft.trim();
    if (t && !values.includes(t)) onChange([...values, t]);
    setDraft('');
  };
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex flex-wrap gap-2 border border-stone-dark bg-white/60 p-2">
        {values.map((v) => (
          <span key={v} className="flex items-center gap-1.5 border border-gold/40 bg-ivory-warm px-2.5 py-1 text-[12px] text-charcoal">
            {v}
            <button onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="text-charcoal-soft hover:text-red-700">
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
          placeholder="Type and press Enter…"
          className="min-w-[140px] flex-1 bg-transparent px-1.5 py-1 text-[13px] outline-none"
        />
      </div>
    </div>
  );
};

const PropertyForm = ({
  initial,
  saving,
  onSave,
  onCancel,
}: {
  initial: Property;
  saving: boolean;
  onSave: (p: Property, removedUrls: string[]) => Promise<void>;
  onCancel: () => void;
}) => {
  const [p, setP] = useState<Property>({ ...initial, videos: initial.videos ?? [] });
  const freshUploads = useRef<string[]>([]);
  useEffect(() => {
    const pending = freshUploads;
    return () => {
      pending.current.forEach((url) => {
        void removeStoredFile(url);
      });
    };
  }, []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imgDraft, setImgDraft] = useState('');
  const [videoDraft, setVideoDraft] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState<'images' | 'videos' | 'brochures' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const brochureRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Property>(k: K, v: Property[K]) => setP((prev) => ({ ...prev, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (p.name.trim().length < 3) e.name = 'Project name is required (min 3 characters).';
    if (p.category === 'partner' && !p.developerName?.trim()) e.developerName = 'Developer name is required for partner projects.';
    if (!p.area.trim()) e.area = 'Area is required.';
    if (!p.city.trim()) e.city = 'City is required.';
    if (!p.priceFrom || p.priceFrom <= 0) e.priceFrom = 'Enter a starting price above zero.';
    if (!p.shortDesc.trim()) e.shortDesc = 'A short description is required.';
    if (!p.description.trim()) e.description = 'Full description is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate() || uploading || saving) return;
    const videos = p.videos ?? [];
    const removed = [
      ...initial.images.filter((url) => !p.images.includes(url)),
      ...(initial.videos ?? []).filter((url) => !videos.includes(url)),
      ...(initial.brochureUrl && initial.brochureUrl !== p.brochureUrl ? [initial.brochureUrl] : []),
    ];
    try {
      await onSave(
        {
          ...p,
          videos,
          slug: p.slug || slugify(p.name),
          developerName: p.category === 'partner' ? p.developerName : undefined,
          reraNo: p.reraNo?.trim() || undefined,
          coverIndex: Math.min(p.coverIndex, Math.max(p.images.length - 1, 0)),
        },
        removed
      );
      freshUploads.current = [];
    } catch {
      // The property list reports the database error.
    }
  };

  const uploadFiles = async (files: FileList | null, kind: 'images' | 'videos') => {
    if (!files?.length) return;
    setUploadError('');
    setUploading(kind);
    const added: string[] = [];
    let problem = '';
    for (const file of Array.from(files).slice(0, kind === 'videos' ? 4 : 8)) {
      try {
        added.push(await uploadPropertyMedia(p.id, file, kind));
      } catch (error) {
        problem = `${file.name}: ${dbMessage(error)}`;
        break;
      }
    }
    if (added.length) {
      freshUploads.current.push(...added);
      setP((prev) => ({ ...prev, [kind]: [...(prev[kind] ?? []), ...added] }));
    }
    setUploadError(problem);
    setUploading(null);
  };

  const uploadBrochure = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading('brochures');
    try {
      const url = await uploadPropertyMedia(p.id, file, 'brochures');
      setP((prev) => {
        if (prev.brochureUrl && prev.brochureUrl !== initial.brochureUrl) {
          freshUploads.current = freshUploads.current.filter((item) => item !== prev.brochureUrl);
          void removeStoredFile(prev.brochureUrl);
        }
        return { ...prev, brochureUrl: url };
      });
      freshUploads.current.push(url);
    } catch (error) {
      setUploadError(dbMessage(error));
    } finally {
      setUploading(null);
    }
  };

  const dropMedia = (kind: 'images' | 'videos', index: number) => {
    const list = (kind === 'images' ? p.images : p.videos) ?? [];
    const url = list[index];
    const original = (kind === 'images' ? initial.images : initial.videos) ?? [];
    if (url && !original.includes(url)) {
      freshUploads.current = freshUploads.current.filter((item) => item !== url);
      void removeStoredFile(url);
    }
    const next = list.filter((_, item) => item !== index);
    if (kind === 'videos') {
      set('videos', next);
      return;
    }
    const coverIndex = p.coverIndex > index ? p.coverIndex - 1 : p.coverIndex === index ? 0 : p.coverIndex;
    setP((prev) => ({ ...prev, images: next, coverIndex: Math.max(0, Math.min(coverIndex, next.length - 1)) }));
  };

  const addRemote = (kind: 'images' | 'videos', value: string, clear: () => void) => {
    const url = value.trim();
    if (!url) return;
    if (url.startsWith('data:')) {
      setUploadError('Upload the file so it is stored in Supabase. Pasted file data is not saved.');
      return;
    }
    if (!isHttpUrl(url)) {
      setUploadError('Paste a full link starting with https://');
      return;
    }
    const list = (kind === 'images' ? p.images : p.videos) ?? [];
    set(kind, [...list, url]);
    clear();
    setUploadError('');
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= p.images.length) return;
    const next = [...p.images];
    [next[i], next[j]] = [next[j], next[i]];
    setP((prev) => ({ ...prev, images: next, coverIndex: prev.coverIndex === i ? j : prev.coverIndex === j ? i : prev.coverIndex }));
  };

  const field = (k: keyof Property) => (errors[k] ? <p className="mt-1 text-[12px] text-red-700">{errors[k]}</p> : null);
  const input = 'input-field';
  const label = 'field-label';

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={label} htmlFor="pf-name">Project Name *</label>
          <input id="pf-name" className={input} value={p.name} onChange={(e) => set('name', e.target.value)} />
          {field('name')}
        </div>
        <div>
          <label className={label} htmlFor="pf-cat">Category *</label>
          <select id="pf-cat" className={input} value={p.category} onChange={(e) => set('category', e.target.value as PropertyCategory)}>
            <option value="own">Own Project</option>
            <option value="partner">Partner Project</option>
          </select>
        </div>
        <div>
          <label className={label} htmlFor="pf-dev">Developer / Partner Name {p.category === 'partner' ? '*' : '(own projects only)'}</label>
          <input
            id="pf-dev"
            className={input}
            value={p.developerName ?? ''}
            onChange={(e) => set('developerName', e.target.value)}
            disabled={p.category === 'own'}
          />
          {field('developerName')}
        </div>
        <div>
          <label className={label} htmlFor="pf-type">Property Type *</label>
          <select id="pf-type" className={input} value={p.type} onChange={(e) => set('type', e.target.value as PropertyType)}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="pf-status">Status *</label>
          <select id="pf-status" className={input} value={p.status} onChange={(e) => set('status', e.target.value as PropertyStatus)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="pf-area">Area *</label>
          <input id="pf-area" className={input} value={p.area} onChange={(e) => set('area', e.target.value)} placeholder="e.g. NH-44 Corridor" />
          {field('area')}
        </div>
        <div>
          <label className={label} htmlFor="pf-city">City *</label>
          <input id="pf-city" className={input} value={p.city} onChange={(e) => set('city', e.target.value)} placeholder="Enter city" />
          {field('city')}
        </div>
        <div>
          <label className={label} htmlFor="pf-price">Price / Starting Price (₹) *</label>
          <input
            id="pf-price"
            type="number"
            min={0}
            className={input}
            value={p.priceFrom}
            onChange={(e) => set('priceFrom', Number(e.target.value))}
          />
          {field('priceFrom')}
        </div>
        <div>
          <label className={label} htmlFor="pf-size">Size Range</label>
          <input id="pf-size" className={input} value={p.sizeRange} onChange={(e) => set('sizeRange', e.target.value)} placeholder="e.g. 150 – 400 sq.yds" />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="pf-config">Configuration</label>
          <input id="pf-config" className={input} value={p.configuration} onChange={(e) => set('configuration', e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="pf-rera">RERA / Approval No.</label>
          <input id="pf-rera" className={input} value={p.reraNo ?? ''} onChange={(e) => set('reraNo', e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="pf-brochure">Brochure</label>
          <div className="flex gap-2">
            <input id="pf-brochure" className={input} value={p.brochureUrl ?? ''} onChange={(e) => set('brochureUrl', e.target.value)} placeholder="https://… or upload a PDF" />
            <button
              type="button"
              onClick={() => brochureRef.current?.click()}
              disabled={uploading !== null}
              className="shrink-0 border border-stone-dark px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-gold disabled:opacity-50"
            >
              {uploading === 'brochures' ? 'Uploading…' : 'PDF'}
            </button>
            <input ref={brochureRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { void uploadBrochure(e.target.files); e.target.value = ''; }} />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="pf-map">Google Maps Link</label>
          <input id="pf-map" className={input} value={p.mapUrl ?? ''} onChange={(e) => set('mapUrl', e.target.value)} placeholder="https://maps.google.com/…" />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="pf-short">Short Description *</label>
          <input id="pf-short" className={input} value={p.shortDesc} onChange={(e) => set('shortDesc', e.target.value)} maxLength={180} />
          {field('shortDesc')}
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="pf-desc">Full Description *</label>
          <textarea id="pf-desc" rows={5} className={input} value={p.description} onChange={(e) => set('description', e.target.value)} />
          {field('description')}
        </div>
        <TagInput label="Amenities" values={p.amenities} onChange={(v) => set('amenities', v)} />
        <TagInput label="Highlights" values={p.highlights} onChange={(v) => set('highlights', v)} />
      </div>

      <div className="mt-6">
        <span className={label}>Images</span>
        <p className="mb-2 text-[12px] text-charcoal-soft">JPG, PNG, WEBP, or GIF up to 8 MB. Files are stored in Supabase.</p>
        <div className="flex gap-2">
          <input
            className={input}
            value={imgDraft}
            onChange={(e) => setImgDraft(e.target.value)}
            placeholder="Paste an image URL…"
            aria-label="Image URL"
          />
          <button
            type="button"
            onClick={() => addRemote('images', imgDraft, () => setImgDraft(''))}
            className="shrink-0 border border-gold px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-dim hover:bg-gold hover:text-ink"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading !== null}
            className="shrink-0 border border-stone-dark px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-gold disabled:opacity-50"
          >
            {uploading === 'images' ? 'Uploading…' : 'Upload'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
            multiple
            className="hidden"
            onChange={(e) => { void uploadFiles(e.target.files, 'images'); e.target.value = ''; }}
          />
        </div>
        {p.images.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {p.images.map((img, i) => (
              <div key={i} className="relative border border-stone-dark">
                <img src={img} alt={`Property image ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-ink/80 px-1.5 py-1">
                  <div className="flex gap-1">
                    <button onClick={() => move(i, -1)} aria-label="Move left" className="text-[10px] text-ivory/70 hover:text-gold">◀</button>
                    <button onClick={() => move(i, 1)} aria-label="Move right" className="text-[10px] text-ivory/70 hover:text-gold">▶</button>
                  </div>
                  <button
                    onClick={() => set('coverIndex', i)}
                    className={`text-[9px] font-bold uppercase tracking-[0.12em] ${p.coverIndex === i ? 'text-gold' : 'text-ivory/50 hover:text-ivory'}`}
                  >
                    {p.coverIndex === i ? 'Cover' : 'Set Cover'}
                  </button>
                  <button
                    onClick={() => dropMedia('images', i)}
                    aria-label="Remove image"
                    className="text-[12px] text-ivory/70 hover:text-red-400"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <span className={label}>Videos</span>
        <p className="mb-2 text-[12px] text-charcoal-soft">MP4, WebM, or MOV up to 100 MB, or a YouTube / Vimeo link. Files are stored in Supabase.</p>
        <div className="flex gap-2">
          <input
            className={input}
            value={videoDraft}
            onChange={(e) => setVideoDraft(e.target.value)}
            placeholder="Paste a video URL…"
            aria-label="Video URL"
          />
          <button
            type="button"
            onClick={() => addRemote('videos', videoDraft, () => setVideoDraft(''))}
            className="shrink-0 border border-gold px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-dim hover:bg-gold hover:text-ink"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => videoRef.current?.click()}
            disabled={uploading !== null}
            className="shrink-0 border border-stone-dark px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-gold disabled:opacity-50"
          >
            {uploading === 'videos' ? 'Uploading…' : 'Upload'}
          </button>
          <input
            ref={videoRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
            multiple
            className="hidden"
            onChange={(e) => { void uploadFiles(e.target.files, 'videos'); e.target.value = ''; }}
          />
        </div>
        {(p.videos ?? []).length > 0 && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(p.videos ?? []).map((url, i) => {
              const embed = videoEmbedUrl(url);
              const fileVideo = /\.(mp4|webm|mov)(\?|$)/i.test(url);
              return (
                <div key={url + i} className="border border-stone-dark bg-white/60">
                  {embed ? (
                    <iframe src={embed} title={`Video ${i + 1}`} className="aspect-video w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                  ) : fileVideo ? (
                    <video src={url} controls className="aspect-video w-full bg-ink" />
                  ) : (
                    <p className="truncate px-3 py-4 text-[12px] text-charcoal-soft">{url}</p>
                  )}
                  <div className="flex justify-end border-t border-stone px-2 py-1">
                    <button type="button" onClick={() => dropMedia('videos', i)} className="text-[12px] text-charcoal-soft hover:text-red-700">
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {uploadError && <p className="mt-3 text-[12px] text-red-700">{uploadError}</p>}

      <div className="mt-6 flex flex-wrap gap-8 border-t border-stone pt-6">
        <label className="flex items-center gap-2.5 text-[13px] text-charcoal">
          <input type="checkbox" checked={p.published} onChange={(e) => set('published', e.target.checked)} className="accent-[#B89B5E]" />
          Published (visible on website)
        </label>
        <label className="flex items-center gap-2.5 text-[13px] text-charcoal">
          <input type="checkbox" checked={p.featured} onChange={(e) => set('featured', e.target.checked)} className="accent-[#B89B5E]" />
          Featured
        </label>
        <label className="flex items-center gap-2.5 text-[13px] text-charcoal">
          <input type="checkbox" checked={Boolean(p.sold)} onChange={(e) => set('sold', e.target.checked)} className="accent-[#B89B5E]" />
          Mark as sold
        </label>
      </div>

      <div className="mt-8 flex justify-end gap-3 border-t border-stone pt-6">
        <button type="button" onClick={onCancel} disabled={saving || uploading !== null} className="border border-stone-dark px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-ink hover:text-ink disabled:opacity-50">
          Cancel
        </button>
        <button type="button" onClick={save} disabled={saving || uploading !== null} className="bg-ink px-8 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-emerald-deep disabled:opacity-50">
          {saving ? 'Saving…' : 'Save Property'}
        </button>
      </div>
    </div>
  );
};

export const AdminProperties = () => {
  const { properties, addProperty, updateProperty, deleteProperty } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | PropertyCategory>('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortAsc, setSortAsc] = useState(true);
  const [editing, setEditing] = useState<{ property: Property; isNew: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Property | null>(null);

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      toast(dbMessage(error));
    }
  };

  const list = useMemo(() => {
    let out = properties.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (query) {
        const hay = `${p.name} ${p.area} ${p.city} ${p.developerName ?? ''}`.toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });
    out = [...out].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
    return out;
  }, [properties, query, catFilter, statusFilter, sortAsc]);

  const save = async (property: Property, isNew: boolean, removedUrls: string[]) => {
    setSaving(true);
    try {
      if (isNew) await addProperty(property);
      else await updateProperty(property.id, property);
      await Promise.all(removedUrls.map((url) => removeStoredFile(url).catch(() => undefined)));
      toast(isNew ? `"${property.name}" added.` : `"${property.name}" updated.`);
      setEditing(null);
    } catch (error) {
      toast(dbMessage(error));
      throw error;
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Properties">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search properties…"
          className="input-field w-full sm:max-w-xs"
          aria-label="Search properties"
        />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value as 'all' | PropertyCategory)} className="input-field w-full sm:max-w-[180px]" aria-label="Filter category">
          <option value="all">All Categories</option>
          <option value="own">Own Projects</option>
          <option value="partner">Partner Projects</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-full sm:max-w-[190px]" aria-label="Filter status">
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => setSortAsc(!sortAsc)} className="flex items-center gap-1.5 border border-stone-dark px-3.5 py-2.5 text-[12px] font-semibold text-charcoal-soft hover:border-gold">
          Sort {sortAsc ? 'A–Z' : 'Z–A'}
          {sortAsc ? <ArrowUp size={13} strokeWidth={1.25} /> : <ArrowDown size={13} strokeWidth={1.25} />}
        </button>
        <button
          onClick={() => setEditing({ property: emptyProperty(), isNew: true })}
          className="flex w-full items-center justify-center gap-2 bg-ink px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-emerald-deep sm:ml-auto sm:w-auto"
        >
          <Plus size={14} strokeWidth={1.25} /> Add Property
        </button>
      </div>

      <div className="space-y-3 md:hidden">
        {list.map((p) => (
          <article key={p.id} className={`border border-stone-dark bg-white/60 p-4 ${p.published ? '' : 'opacity-60'}`}>
            <p className="font-semibold text-ink">{p.name}</p>
            <p className="mt-1 text-[12px] text-charcoal-soft">{p.type} · {p.status}{p.sold ? ' · Sold' : ''}</p>
            <p className="text-[12px] text-charcoal-soft">{p.area}, {p.city}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1">
              <button onClick={() => setEditing({ property: { ...p, videos: p.videos ?? [] }, isNew: false })} className="border border-stone-dark px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal-soft">Edit</button>
              <button onClick={() => void run(() => updateProperty(p.id, { published: !p.published }))} className="border border-stone-dark px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal-soft">
                {p.published ? 'Hide' : 'Show'}
              </button>
              <button onClick={() => setConfirmDelete(p)} className="border border-stone-dark px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-red-700">Delete</button>
            </div>
          </article>
        ))}
        {list.length === 0 && <p className="border border-stone-dark px-4 py-10 text-center text-[14px] text-charcoal-soft">No properties match these filters.</p>}
      </div>

      <div className="hidden overflow-x-auto border border-stone-dark bg-white/60 md:block">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-stone-dark text-[10px] uppercase tracking-[0.14em] text-charcoal-soft">
              <th className="px-4 py-3.5">Project</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Type / Status</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {list.map((p) => (
              <tr key={p.id} className={p.published ? '' : 'opacity-50'}>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-ink">
                    {p.name}
                    {p.featured && <Star size={12} strokeWidth={1.25} className="ml-1.5 inline text-gold" fill="currentColor" />}
                    {p.sold && <span className="ml-2 bg-red-700 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white">Sold</span>}
                  </p>
                  <p className="text-[12px] text-charcoal-soft">{p.sizeRange || p.type}</p>
                </td>
                <td className="px-4 py-3.5">
                  <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${p.category === 'own' ? 'bg-gold/20 text-gold-dim' : 'bg-stone text-charcoal-soft'}`}>
                    {p.category === 'own' ? 'Own' : 'Partner'}
                  </span>
                  {!p.published && <span className="ml-2 text-[10px] font-bold uppercase tracking-[0.12em] text-red-700">Hidden</span>}
                </td>
                <td className="px-4 py-3.5 text-charcoal-soft">{p.type} · {p.status}</td>
                <td className="px-4 py-3.5 text-charcoal-soft">{p.area}, {p.city}</td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => setEditing({ property: { ...p, videos: p.videos ?? [] }, isNew: false })} aria-label={`Edit ${p.name}`} className="p-2 text-charcoal-soft hover:text-gold-dim">
                      <Pencil size={15} strokeWidth={1.25} />
                    </button>
                    <button
                      onClick={() => void run(() => updateProperty(p.id, { featured: !p.featured }))}
                      aria-label={`Toggle featured for ${p.name}`}
                      className={`p-2 ${p.featured ? 'text-gold' : 'text-charcoal-soft hover:text-gold-dim'}`}
                    >
                      <Star size={15} strokeWidth={1.25} />
                    </button>
                    <button
                      onClick={() => void run(() => updateProperty(p.id, { published: !p.published }))}
                      className={`p-2 text-[10px] font-bold uppercase tracking-[0.1em] ${p.published ? 'text-emerald-deep' : 'text-red-700'}`}
                    >
                      {p.published ? 'Hide' : 'Show'}
                    </button>
                    <button onClick={() => setConfirmDelete(p)} aria-label={`Delete ${p.name}`} className="p-2 text-charcoal-soft hover:text-red-700">
                      <Trash2 size={15} strokeWidth={1.25} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="px-4 py-10 text-center text-[14px] text-charcoal-soft">No properties match these filters.</p>}
      </div>

      <Drawer open={editing !== null} onClose={() => { if (!saving) setEditing(null); }} title={editing?.isNew ? 'Add Property' : 'Edit Property'} wide>
        {editing && (
          <PropertyForm
            initial={editing.property}
            saving={saving}
            onSave={(property, removedUrls) => save(property, editing.isNew, removedUrls)}
            onCancel={() => { if (!saving) setEditing(null); }}
          />
        )}
      </Drawer>

      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title={`Delete "${confirmDelete?.name}"?`}
        footer={
          <>
            <button onClick={() => setConfirmDelete(null)} className="border border-stone-dark px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-ink hover:text-ink">
              Cancel
            </button>
            <button
              onClick={() => {
                if (!confirmDelete) return;
                const target = confirmDelete;
                void (async () => {
                  try {
                    await deleteProperty(target.id);
                    toast(`"${target.name}" deleted.`);
                    setConfirmDelete(null);
                  } catch (error) {
                    toast(dbMessage(error));
                  }
                })();
              }}
              className="bg-red-700 px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-red-800"
            >
              Delete Permanently
            </button>
          </>
        }
      >
        <p className="text-[14px] leading-[1.8] text-charcoal-soft">
          This permanently removes the project from the website. Consider using <span className="font-semibold text-charcoal">Hide</span> instead if you may want it back.
        </p>
      </Modal>
    </AdminShell>
  );
};
