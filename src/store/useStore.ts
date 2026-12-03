import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useMemo } from 'react';
import { normalizePropertyType, type Enquiry, type Property, type SiteSettings, type SiteState } from '../data/types';
import { defaultSettings, seedEnquiries, seedProperties } from '../data/seed';

const KEY = 'sg-infra-store-v1';

interface StoreState extends SiteState {
  addProperty: (p: Property) => void;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  addEnquiry: (e: Enquiry) => void;
  updateEnquiry: (id: string, patch: Partial<Enquiry>) => void;
  deleteEnquiry: (id: string) => void;
  updateSettings: (s: SiteSettings) => void;
  resetDemoData: () => void;
}

const seedState = (): SiteState => ({
  properties: seedProperties,
  enquiries: seedEnquiries,
  settings: defaultSettings,
});

// WARNING: this store is a frontend-only demo. It is NOT real security or real
// persistence — replace with a backend before production launch.
export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      ...seedState(),
      addProperty: (p) => set((s) => ({ properties: [p, ...s.properties] })),
      updateProperty: (id, patch) =>
        set((s) => ({ properties: s.properties.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deleteProperty: (id) => set((s) => ({ properties: s.properties.filter((p) => p.id !== id) })),
      addEnquiry: (e) => set((s) => ({ enquiries: [e, ...s.enquiries] })),
      updateEnquiry: (id, patch) =>
        set((s) => ({ enquiries: s.enquiries.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
      deleteEnquiry: (id) => set((s) => ({ enquiries: s.enquiries.filter((e) => e.id !== id) })),
      updateSettings: (settings) => set({ settings }),
      resetDemoData: () => set({ ...seedState() }),
    }),
    {
      name: KEY,
      version: 3,
      migrate: (persisted, version) => {
        const state = persisted as SiteState;
        if (!Array.isArray(state?.properties)) return state;
        const hideNote = (text: string) => text.replace(/\s*\(Sample data — edit in Admin\.\)/g, '');
        return {
          ...state,
          properties: state.properties.map((p) => ({
            ...p,
            type: version < 2 ? normalizePropertyType(p.type, p.status) : p.type,
            description: version < 3 ? hideNote(p.description) : p.description,
            shortDesc: version < 3 ? hideNote(p.shortDesc) : p.shortDesc,
          })),
        };
      },
    }
  )
);

export const useProperties = () => useStore((s) => s.properties);
export const usePublishedProperties = () => {
  const properties = useStore((s) => s.properties);
  return useMemo(() => properties.filter((p) => p.published), [properties]);
};
export const useSettings = () => useStore((s) => s.settings);
