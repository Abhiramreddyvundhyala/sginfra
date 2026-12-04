import { defaultSettings, seedEnquiries, seedProperties } from '../data/seed';
import {
  normalizePropertyType,
  type Enquiry,
  type EnquiryStatus,
  type Property,
  type PropertyCategory,
  type PropertyStatus,
  type SiteSettings,
  type SiteState,
} from '../data/types';
import { removePropertyMedia } from './media';
import { requireSupabase } from './supabase';

const STATUSES: PropertyStatus[] = ['Ready', 'Under Construction', 'Upcoming', 'Open Plots'];
const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Closed'];

type PropertyRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  developer_name: string | null;
  type: string;
  status: string;
  city: string;
  area: string;
  price_from: number | string;
  size_range: string;
  configuration: string;
  rera_no: string | null;
  short_desc: string;
  description: string;
  amenities: string[] | null;
  highlights: string[] | null;
  images: string[] | null;
  videos: string[] | null;
  cover_index: number;
  brochure_url: string | null;
  map_url: string | null;
  featured: boolean;
  sold: boolean | null;
  published: boolean;
  created_at: string;
};

type EnquiryRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  country: string | null;
  interest: string;
  budget: string | null;
  message: string | null;
  property_ref: string | null;
  status: string;
  created_at: string;
};

type SettingsRow = {
  id: string;
  stats: unknown;
  phone: string;
  whatsapp: string;
  email: string;
  addresses: string[] | null;
  socials: unknown;
};

const asStatus = (value: string): PropertyStatus =>
  (STATUSES as string[]).includes(value) ? (value as PropertyStatus) : 'Upcoming';

const asCategory = (value: string): PropertyCategory => (value === 'partner' ? 'partner' : 'own');

const asEnquiryStatus = (value: string): EnquiryStatus =>
  (ENQUIRY_STATUSES as string[]).includes(value) ? (value as EnquiryStatus) : 'New';

const textList = (value: string[] | null | undefined) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []);

export const propertyFromRow = (row: PropertyRow): Property => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  category: asCategory(row.category),
  developerName: row.developer_name ?? undefined,
  type: normalizePropertyType(row.type, row.status),
  status: asStatus(row.status),
  city: row.city,
  area: row.area,
  priceFrom: Number(row.price_from) || 0,
  sizeRange: row.size_range ?? '',
  configuration: row.configuration ?? '',
  reraNo: row.rera_no ?? undefined,
  shortDesc: row.short_desc ?? '',
  description: row.description ?? '',
  amenities: textList(row.amenities),
  highlights: textList(row.highlights),
  images: textList(row.images),
  videos: textList(row.videos),
  coverIndex: Number(row.cover_index) || 0,
  brochureUrl: row.brochure_url ?? undefined,
  mapUrl: row.map_url ?? undefined,
  featured: Boolean(row.featured),
  sold: Boolean(row.sold),
  published: Boolean(row.published),
  createdAt: row.created_at,
});

export const propertyToRow = (property: Property) => ({
  id: property.id,
  slug: property.slug,
  name: property.name.trim(),
  category: property.category,
  developer_name: property.category === 'partner' ? property.developerName?.trim() || null : null,
  type: property.type,
  status: property.status,
  city: property.city.trim(),
  area: property.area.trim(),
  price_from: property.priceFrom,
  size_range: property.sizeRange,
  configuration: property.configuration,
  rera_no: property.reraNo?.trim() || null,
  short_desc: property.shortDesc,
  description: property.description,
  amenities: property.amenities,
  highlights: property.highlights,
  images: property.images,
  videos: property.videos ?? [],
  cover_index: property.coverIndex,
  brochure_url: property.brochureUrl?.trim() || null,
  map_url: property.mapUrl?.trim() || null,
  featured: property.featured,
  sold: Boolean(property.sold),
  published: property.published,
  created_at: property.createdAt,
});

const propertyPatchToRow = (patch: Partial<Property>) => {
  const row: Record<string, unknown> = {};
  if (patch.slug !== undefined) row.slug = patch.slug;
  if (patch.name !== undefined) row.name = patch.name.trim();
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.developerName !== undefined || patch.category === 'own') {
    if (patch.category === 'own') row.developer_name = null;
    else if (patch.developerName !== undefined) row.developer_name = patch.developerName.trim() || null;
  }
  if (patch.type !== undefined) row.type = patch.type;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.city !== undefined) row.city = patch.city.trim();
  if (patch.area !== undefined) row.area = patch.area.trim();
  if (patch.priceFrom !== undefined) row.price_from = patch.priceFrom;
  if (patch.sizeRange !== undefined) row.size_range = patch.sizeRange;
  if (patch.configuration !== undefined) row.configuration = patch.configuration;
  if (patch.reraNo !== undefined) row.rera_no = patch.reraNo.trim() || null;
  if (patch.shortDesc !== undefined) row.short_desc = patch.shortDesc;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.amenities !== undefined) row.amenities = patch.amenities;
  if (patch.highlights !== undefined) row.highlights = patch.highlights;
  if (patch.images !== undefined) row.images = patch.images;
  if (patch.videos !== undefined) row.videos = patch.videos;
  if (patch.coverIndex !== undefined) row.cover_index = patch.coverIndex;
  if (patch.brochureUrl !== undefined) row.brochure_url = patch.brochureUrl.trim() || null;
  if (patch.mapUrl !== undefined) row.map_url = patch.mapUrl.trim() || null;
  if (patch.featured !== undefined) row.featured = patch.featured;
  if (patch.sold !== undefined) row.sold = patch.sold;
  if (patch.published !== undefined) row.published = patch.published;
  if (patch.createdAt !== undefined) row.created_at = patch.createdAt;
  return row;
};

const enquiryFromRow = (row: EnquiryRow): Enquiry => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email ?? undefined,
  country: row.country ?? undefined,
  interest: row.interest,
  budget: row.budget ?? undefined,
  message: row.message ?? undefined,
  propertyRef: row.property_ref ?? undefined,
  status: asEnquiryStatus(row.status),
  createdAt: row.created_at,
});

const enquiryToRow = (enquiry: Enquiry) => ({
  id: enquiry.id,
  name: enquiry.name,
  phone: enquiry.phone,
  email: enquiry.email ?? null,
  country: enquiry.country ?? null,
  interest: enquiry.interest,
  budget: enquiry.budget ?? null,
  message: enquiry.message ?? null,
  property_ref: enquiry.propertyRef ?? null,
  status: enquiry.status,
  created_at: enquiry.createdAt,
});

const asStats = (value: unknown): SiteSettings['stats'] => {
  if (!Array.isArray(value)) return defaultSettings.stats;
  const stats = value
    .filter((item): item is { value?: unknown; suffix?: unknown; label?: unknown } => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      value: String(item.value ?? ''),
      suffix: String(item.suffix ?? ''),
      label: String(item.label ?? ''),
    }))
    .filter((item) => item.label);
  return stats.length ? stats : defaultSettings.stats;
};

const asSocials = (value: unknown): SiteSettings['socials'] => {
  if (!Array.isArray(value)) return defaultSettings.socials;
  return value
    .filter((item): item is { label?: unknown; url?: unknown } => Boolean(item) && typeof item === 'object')
    .map((item) => ({ label: String(item.label ?? ''), url: String(item.url ?? '') }));
};

const settingsFromRow = (row: SettingsRow): SiteSettings => ({
  stats: asStats(row.stats),
  phone: row.phone,
  whatsapp: row.whatsapp,
  email: row.email,
  addresses: textList(row.addresses),
  socials: asSocials(row.socials),
});

const settingsToRow = (settings: SiteSettings) => ({
  id: 'default',
  stats: settings.stats,
  phone: settings.phone,
  whatsapp: settings.whatsapp,
  email: settings.email,
  addresses: settings.addresses,
  socials: settings.socials,
});

export const loadSite = async (): Promise<SiteState> => {
  const db = requireSupabase();
  const { data: sessionData } = await db.auth.getSession();
  const [propertiesRes, enquiriesRes, settingsRes] = await Promise.all([
    db.from('properties').select('*').order('created_at', { ascending: false }),
    sessionData.session
      ? db.from('enquiries').select('*').order('created_at', { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    db.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
  ]);
  if (propertiesRes.error) throw propertiesRes.error;
  if (enquiriesRes.error) throw enquiriesRes.error;
  if (settingsRes.error) throw settingsRes.error;
  return {
    properties: ((propertiesRes.data ?? []) as PropertyRow[]).map(propertyFromRow),
    enquiries: ((enquiriesRes.data ?? []) as EnquiryRow[]).map(enquiryFromRow),
    settings: settingsRes.data ? settingsFromRow(settingsRes.data as SettingsRow) : defaultSettings,
  };
};

export const insertProperty = async (property: Property) => {
  const db = requireSupabase();
  const { error } = await db.from('properties').insert(propertyToRow(property));
  if (error) throw error;
};

export const updatePropertyRow = async (id: string, patch: Partial<Property>) => {
  const db = requireSupabase();
  const { error } = await db.from('properties').update(propertyPatchToRow(patch)).eq('id', id);
  if (error) throw error;
};

export const deletePropertyRow = async (id: string) => {
  const db = requireSupabase();
  const { error } = await db.from('properties').delete().eq('id', id);
  if (error) throw error;
  await removePropertyMedia(id).catch(() => undefined);
};

export const insertEnquiry = async (enquiry: Enquiry) => {
  const db = requireSupabase();
  const { error } = await db.from('enquiries').insert(enquiryToRow(enquiry));
  if (error) throw error;
};

export const updateEnquiryRow = async (id: string, patch: Partial<Enquiry>) => {
  const db = requireSupabase();
  const row: Record<string, unknown> = {};
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.phone !== undefined) row.phone = patch.phone;
  if (patch.email !== undefined) row.email = patch.email ?? null;
  if (patch.message !== undefined) row.message = patch.message ?? null;
  const { error } = await db.from('enquiries').update(row).eq('id', id);
  if (error) throw error;
};

export const deleteEnquiryRow = async (id: string) => {
  const db = requireSupabase();
  const { error } = await db.from('enquiries').delete().eq('id', id);
  if (error) throw error;
};

export const saveSettings = async (settings: SiteSettings) => {
  const db = requireSupabase();
  const { error } = await db.from('site_settings').upsert(settingsToRow(settings));
  if (error) throw error;
};

export const replaceWithSampleData = async () => {
  const db = requireSupabase();
  const existing = await db.from('properties').select('id');
  if (existing.error) throw existing.error;
  const clearedEnquiries = await db.from('enquiries').delete().neq('id', '');
  if (clearedEnquiries.error) throw clearedEnquiries.error;
  const clearedProperties = await db.from('properties').delete().neq('id', '');
  if (clearedProperties.error) throw clearedProperties.error;
  await Promise.all(((existing.data ?? []) as { id: string }[]).map((row) => removePropertyMedia(row.id).catch(() => undefined)));
  const inserted = await db.from('properties').insert(seedProperties.map((property) => propertyToRow({ ...property, videos: property.videos ?? [] })));
  if (inserted.error) throw inserted.error;
  const enquiries = await db.from('enquiries').insert(seedEnquiries.map(enquiryToRow));
  if (enquiries.error) throw enquiries.error;
  await saveSettings(defaultSettings);
};

export const ensureAdminAccess = async (userId: string): Promise<'ok' | 'not-admin' | 'setup'> => {
  const db = requireSupabase();
  const existing = await db.from('admins').select('user_id').eq('user_id', userId).maybeSingle();
  if (existing.error) {
    if (/does not exist|schema cache|could not find the table/i.test(existing.error.message)) return 'setup';
    throw existing.error;
  }
  if (existing.data) return 'ok';
  const claimed = await db.rpc('claim_admin');
  if (!claimed.error) return 'ok';
  const claimMessage = claimed.error.message ?? '';
  if (/already exists/i.test(claimMessage)) return 'not-admin';
  if (/does not exist|schema cache|could not find the function/i.test(claimMessage)) return 'setup';
  throw claimed.error;
};
