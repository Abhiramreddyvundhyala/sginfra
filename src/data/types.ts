export type PropertyCategory = 'own' | 'partner';
export const PROPERTY_TYPES = [
  'Open Plots',
  'Flats',
  'Apartments',
  'Under Construction Flats',
  'Independent Houses',
  'Premium Villas',
  'Property Investment Opportunities',
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type PropertyStatus = 'Ready' | 'Under Construction' | 'Upcoming' | 'Open Plots';

const LEGACY_TYPES: Record<string, PropertyType> = {
  'Open Plot': 'Open Plots',
  Villa: 'Premium Villas',
  Apartment: 'Apartments',
  'Independent House': 'Independent Houses',
  Commercial: 'Property Investment Opportunities',
  'Joint Venture': 'Property Investment Opportunities',
};

export const normalizePropertyType = (type: string, status?: string): PropertyType => {
  if ((PROPERTY_TYPES as readonly string[]).includes(type)) return type as PropertyType;
  if (type === 'Apartment' && status === 'Under Construction') return 'Under Construction Flats';
  return LEGACY_TYPES[type] ?? 'Property Investment Opportunities';
};
export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';

export interface Property {
  id: string;
  slug: string;
  name: string;
  category: PropertyCategory;
  developerName?: string;
  type: PropertyType;
  status: PropertyStatus;
  city: string;
  area: string;
  priceFrom: number;
  sizeRange: string;
  configuration: string;
  reraNo?: string;
  shortDesc: string;
  description: string;
  amenities: string[];
  highlights: string[];
  images: string[];
  videos?: string[];
  coverIndex: number;
  brochureUrl?: string;
  mapUrl?: string;
  featured: boolean;
  sold?: boolean;
  published: boolean;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  country?: string;
  interest: string;
  budget?: string;
  message?: string;
  propertyRef?: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface SiteSettings {
  stats: { value: string; suffix: string; label: string }[];
  phone: string;
  whatsapp: string;
  email: string;
  addresses: string[];
  socials: { label: string; url: string }[];
}

export interface SiteState {
  properties: Property[];
  enquiries: Enquiry[];
  settings: SiteSettings;
}
