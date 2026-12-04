import { supabase } from './supabase';

export const MEDIA_BUCKET = 'property-media';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const PDF_TYPES = ['application/pdf'];

const EXT_TYPE: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  pdf: 'application/pdf',
};

const LIMITS = {
  images: 8 * 1024 * 1024,
  videos: 100 * 1024 * 1024,
  brochures: 20 * 1024 * 1024,
} as const;

export type MediaKind = keyof typeof LIMITS;

const allowedTypes = (kind: MediaKind) =>
  kind === 'images' ? IMAGE_TYPES : kind === 'videos' ? VIDEO_TYPES : PDF_TYPES;

const extensionOf = (file: File) => file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ?? '';

const contentTypeOf = (file: File, kind: MediaKind) => {
  if (allowedTypes(kind).includes(file.type)) return file.type;
  return EXT_TYPE[extensionOf(file)] ?? '';
};

export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

export const videoEmbedUrl = (value: string): string | null => {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const watch = url.searchParams.get('v');
      if (watch) return `https://www.youtube.com/embed/${watch}`;
      const parts = url.pathname.split('/').filter(Boolean);
      const marker = parts.findIndex((part) => part === 'embed' || part === 'shorts');
      if (marker >= 0 && parts[marker + 1]) return `https://www.youtube.com/embed/${parts[marker + 1]}`;
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = url.pathname.split('/').filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
};

export const uploadPropertyMedia = async (propertyId: string, file: File, kind: MediaKind) => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, then restart the dev server.');
  }
  const contentType = contentTypeOf(file, kind);
  if (!contentType) {
    throw new Error(
      kind === 'videos'
        ? 'Upload an MP4, WebM, or MOV video.'
        : kind === 'images'
          ? 'Upload a JPG, PNG, WEBP, or GIF image.'
          : 'Upload a PDF brochure.'
    );
  }
  if (file.size > LIMITS[kind]) {
    throw new Error(`This file is too large. The limit is ${Math.round(LIMITS[kind] / (1024 * 1024))} MB.`);
  }
  const ext = extensionOf(file) || 'bin';
  const path = `${propertyId}/${kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType,
  });
  if (error) throw error;
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
};

const pathFromPublicUrl = (url: string) => {
  const base = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/$/, '');
  const marker = '/storage/v1/object/public/property-media/';
  if (!base || !url.startsWith(`${base}${marker}`)) return null;
  const path = decodeURIComponent(url.slice((base + marker).length).split('?')[0]);
  return path || null;
};

export const removeStoredFile = async (url: string) => {
  const path = pathFromPublicUrl(url);
  if (!path || !supabase) return;
  await supabase.storage.from(MEDIA_BUCKET).remove([path]);
};

export const removePropertyMedia = async (propertyId: string) => {
  if (!supabase) return;
  for (const folder of ['images', 'videos', 'brochures'] as const) {
    const prefix = `${propertyId}/${folder}`;
    const { data, error } = await supabase.storage.from(MEDIA_BUCKET).list(prefix, { limit: 100 });
    if (error || !data?.length) continue;
    const paths = data.filter((file) => file.name).map((file) => `${prefix}/${file.name}`);
    if (paths.length) await supabase.storage.from(MEDIA_BUCKET).remove(paths);
  }
};
