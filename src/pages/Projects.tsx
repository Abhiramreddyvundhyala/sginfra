import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, List, Search } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { PageHero } from '../components/blocks';
import { Reveal } from '../components/ui';
import { usePublishedProperties, useStore } from '../store/useStore';
import { formatPrice } from '../lib/utils';
import { PROPERTY_TYPES } from '../data/types';

const BUDGET_OPTIONS = [
  { value: 0, label: 'Any Budget' },
  { value: 2500000, label: 'Under ₹25 Lakh' },
  { value: 5000000, label: 'Under ₹50 Lakh' },
  { value: 10000000, label: 'Under ₹1 Crore' },
  { value: 20000000, label: 'Under ₹2 Crore' },
];

type CategoryFilter = 'all' | 'own' | 'partner';

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'own', label: 'SG INFRA Own Projects' },
  { value: 'partner', label: 'Associated Developer Projects' },
  { value: 'all', label: 'All' },
];

export const Projects = () => {
  const properties = usePublishedProperties();
  const ready = useStore((state) => state.ready);
  const [params] = useSearchParams();
  const [category, setCategory] = useState<CategoryFilter>(
    params.get('category') === 'partner' || params.get('category') === 'own' ? (params.get('category') as CategoryFilter) : 'all'
  );
  const [location, setLocation] = useState(params.get('location') ?? '');
  const [type, setType] = useState(params.get('type') ?? '');
  const [status, setStatus] = useState('');
  const [budget, setBudget] = useState(params.get('budget') ?? '');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const cities = useMemo(() => Array.from(new Set(properties.map((p) => p.city))), [properties]);
  const statuses = useMemo(() => Array.from(new Set(properties.map((p) => p.status))), [properties]);

  const filtered = useMemo(
    () =>
      properties.filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (location && p.city !== location) return false;
        if (type && p.type !== type) return false;
        if (status && p.status !== status) return false;
        if (budget && p.priceFrom > parseInt(budget, 10)) return false;
        if (query) {
          const hay = `${p.name} ${p.area} ${p.city} ${p.developerName ?? ''}`.toLowerCase();
          if (!hay.includes(query.toLowerCase())) return false;
        }
        return true;
      }),
    [properties, category, location, type, status, budget, query]
  );

  const select =
    'w-full appearance-none border border-stone-dark bg-white/60 px-3.5 py-3 text-[13px] text-charcoal focus:border-gold focus:outline-none';

  return (
    <>
      <PageHero
        eyebrow="Our Portfolio"
        title="Projects with our name on them — and projects we vouch for."
        intro="Every listing below is either developed by SG INFRA or evaluated and vetted from a trusted developer partner. The difference is always clearly marked."
        image="https://images.pexels.com/photos/19392859/pexels-photo-19392859.jpeg?auto=compress&cs=tinysrgb&w=1600"
      />

      <section className="bg-ivory">
        <div className="container-shell py-14 lg:py-20">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex w-full flex-col border border-gold/50 sm:w-auto sm:flex-row sm:flex-wrap" role="tablist" aria-label="Filter by category">
                {CATEGORY_TABS.map((t) => (
                  <button
                    key={t.value}
                    role="tab"
                    aria-selected={category === t.value}
                    onClick={() => setCategory(t.value)}
                    className={`px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.12em] transition-all duration-500 sm:px-5 sm:text-[11px] sm:tracking-[0.14em] ${
                      category === t.value ? 'bg-gold text-ink' : 'text-gold-dim hover:bg-gold/10'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="flex border border-stone-dark">
                <button
                  onClick={() => setView('grid')}
                  className={`p-3 ${view === 'grid' ? 'bg-ink text-ivory' : 'text-charcoal-soft'}`}
                  aria-label="Grid view"
                >
                  <LayoutGrid size={16} strokeWidth={1.25} />
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`p-3 ${view === 'list' ? 'bg-ink text-ivory' : 'text-charcoal-soft'}`}
                  aria-label="List view"
                >
                  <List size={16} strokeWidth={1.25} />
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-6 grid gap-3 border border-stone-dark bg-white/50 p-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative">
                <Search size={15} strokeWidth={1.25} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-soft" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, area…"
                  className={`${select} pl-10`}
                  aria-label="Search projects"
                />
              </div>
              <select value={location} onChange={(e) => setLocation(e.target.value)} className={select} aria-label="Location">
                <option value="">All Locations</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={type} onChange={(e) => setType(e.target.value)} className={select} aria-label="Property type">
                <option value="">All Types</option>
                {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={select} aria-label="Status">
                <option value="">All Statuses</option>
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
              <select value={budget} onChange={(e) => setBudget(e.target.value)} className={select} aria-label="Budget">
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b.label} value={b.value}>{b.label}</option>
                ))}
              </select>
            </div>
          </Reveal>

          <p className="mt-6 text-[13px] text-charcoal-soft" role="status">
            {ready ? `Showing ${filtered.length} of ${properties.length} projects` : 'Loading projects…'}
            {budget ? ` · budget up to ${formatPrice(parseInt(budget, 10))}` : ''}
          </p>

          <motion.div
            layout
            className={`mt-8 gap-8 ${view === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3' : 'flex flex-col'}`}
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={view === 'list' ? 'max-w-3xl' : ''}
                >
                  <PropertyCard p={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="mt-16 border border-stone-dark bg-white/50 p-14 text-center">
              <p className="font-serif text-3xl text-ink">No projects match these filters.</p>
              <p className="mt-3 text-[15px] text-charcoal-soft">
                Try widening the budget or clearing a filter — or talk to an advisor about upcoming inventory.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
