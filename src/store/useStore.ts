import { create } from 'zustand';
import { useMemo } from 'react';
import type { Enquiry, Property, SiteSettings, SiteState } from '../data/types';
import { defaultSettings } from '../data/seed';
import {
  deleteEnquiryRow,
  deletePropertyRow,
  insertEnquiry,
  insertProperty,
  loadSite,
  replaceWithSampleData,
  saveSettings,
  updateEnquiryRow,
  updatePropertyRow,
} from '../lib/db';
import { friendlyLoadError } from '../lib/errors';
import { supabaseConfigured } from '../lib/supabase';

interface StoreState extends SiteState {
  ready: boolean;
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  addProperty: (property: Property) => Promise<void>;
  updateProperty: (id: string, patch: Partial<Property>) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  addEnquiry: (enquiry: Enquiry) => Promise<void>;
  updateEnquiry: (id: string, patch: Partial<Enquiry>) => Promise<void>;
  deleteEnquiry: (id: string) => Promise<void>;
  updateSettings: (settings: SiteSettings) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const emptySite = (): SiteState => ({
  properties: [],
  enquiries: [],
  settings: defaultSettings,
});

let loadSeq = 0;

export const useStore = create<StoreState>()((set) => ({
  ...emptySite(),
  ready: false,
  loading: false,
  error: null,
  load: async () => {
    const seq = ++loadSeq;
    if (!supabaseConfigured) {
      set({
        ...emptySite(),
        ready: true,
        loading: false,
        error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to a .env file, then restart the dev server.',
      });
      return;
    }
    set({ loading: true, error: null });
    try {
      const data = await loadSite();
      if (seq !== loadSeq) return;
      set({ ...data, ready: true, loading: false, error: null });
    } catch (error) {
      if (seq !== loadSeq) return;
      set({ ready: true, loading: false, error: friendlyLoadError(error) });
    }
  },
  addProperty: async (property) => {
    await insertProperty(property);
    set((state) => ({ properties: [property, ...state.properties] }));
  },
  updateProperty: async (id, patch) => {
    await updatePropertyRow(id, patch);
    set((state) => ({
      properties: state.properties.map((property) => (property.id === id ? { ...property, ...patch } : property)),
    }));
  },
  deleteProperty: async (id) => {
    await deletePropertyRow(id);
    set((state) => ({ properties: state.properties.filter((property) => property.id !== id) }));
  },
  addEnquiry: async (enquiry) => {
    await insertEnquiry(enquiry);
    set((state) => ({ enquiries: [enquiry, ...state.enquiries] }));
  },
  updateEnquiry: async (id, patch) => {
    await updateEnquiryRow(id, patch);
    set((state) => ({
      enquiries: state.enquiries.map((enquiry) => (enquiry.id === id ? { ...enquiry, ...patch } : enquiry)),
    }));
  },
  deleteEnquiry: async (id) => {
    await deleteEnquiryRow(id);
    set((state) => ({ enquiries: state.enquiries.filter((enquiry) => enquiry.id !== id) }));
  },
  updateSettings: async (settings) => {
    await saveSettings(settings);
    set({ settings });
  },
  resetDemoData: async () => {
    await replaceWithSampleData();
    const data = await loadSite();
    set({ ...data, ready: true, loading: false, error: null });
  },
}));

export const useProperties = () => useStore((state) => state.properties);
export const usePublishedProperties = () => {
  const properties = useStore((state) => state.properties);
  return useMemo(() => properties.filter((property) => property.published), [properties]);
};
export const useSettings = () => useStore((state) => state.settings);
