import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Property } from '../data/types';
import { formatPrice } from '../lib/utils';
import { OwnBadge, PartnerBadge, Reveal, SoldBadge } from './ui';

const Img = ({ src, alt }: { src: string; alt: string }) => (
  <div className="img-grade group relative aspect-[4/3] overflow-hidden bg-stone">
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-1000 ease-luxe group-hover:scale-[1.04]"
      onError={(e) => {
        (e.target as HTMLImageElement).style.opacity = '0';
      }}
    />
  </div>
);

export const PropertyCard = ({ p, index = 0, large = false }: { p: Property; index?: number; large?: boolean }) => {
  const own = p.category === 'own';
  const cover = p.images[p.coverIndex] ?? p.images[0];

  return (
    <Reveal delay={Math.min(index * 0.08, 0.3)} className="h-full">
      <article
        className={`group flex h-full flex-col border transition-all duration-700 ease-luxe ${
          own
            ? 'border-gold/50 bg-ivory-warm shadow-[0_0_0_1px_rgba(184,155,94,0.18)] hover:border-gold'
            : 'border-stone-dark bg-white/50 hover:border-ink/30'
        } ${large ? 'lg:-my-2' : ''}`}
      >
        <div className="relative">
          <Link to={`/projects/${p.slug}`} aria-label={`View details of ${p.name}`}>
            {cover ? (
              <Img src={cover} alt={`${p.name} — ${p.type} in ${p.area}, ${p.city}`} />
            ) : (
              <div className="img-grade aspect-[4/3] bg-stone" />
            )}
          </Link>
          <div className="absolute left-4 top-4">{own ? <OwnBadge /> : <PartnerBadge />}</div>
          {p.sold && (
            <div className="absolute right-4 top-4">
              <SoldBadge />
            </div>
          )}
          <span className="absolute bottom-4 right-4 border border-ivory/40 bg-ink/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-sm">
            {p.status}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-6">
          {own ? (
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dim">Developed by SG INFRA</p>
          ) : (
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal-soft">
              In association with {p.developerName}
            </p>
          )}
          <h3 className={`mt-2 font-serif text-2xl text-ink ${large ? 'lg:text-[28px]' : ''}`}>
            <Link to={`/projects/${p.slug}`} className="transition-colors duration-500 hover:text-gold-dim">
              {p.name}
            </Link>
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-charcoal-soft">
            <MapPin size={13} strokeWidth={1.25} className="text-gold" />
            {p.area}, {p.city}
          </p>
          <p className="mt-3 line-clamp-2 text-[14px] leading-[1.7] text-charcoal-soft">{p.shortDesc}</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-stone pt-4 text-[13px] sm:grid-cols-3">
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[10px] uppercase tracking-[0.14em] text-charcoal-soft/70">Type</dt>
              <dd className="mt-1 font-medium text-charcoal">{p.type}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-charcoal-soft/70">Size</dt>
              <dd className="mt-1 font-medium text-charcoal">{p.sizeRange.split('·')[0]}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-charcoal-soft/70">From</dt>
              <dd className={`mt-1 font-serif text-[17px] ${own ? 'text-gold-dim' : 'text-ink'}`}>{formatPrice(p.priceFrom)}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
            <Link to={`/projects/${p.slug}`} className="link-underline">
              View Details <ArrowRight size={13} strokeWidth={1.25} />
            </Link>
            <Link
              to={`/contact?property=${p.slug}`}
              className={`text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-500 ${
                own ? 'text-gold-dim hover:text-gold' : 'text-charcoal-soft hover:text-ink'
              }`}
            >
              Enquire
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
};
