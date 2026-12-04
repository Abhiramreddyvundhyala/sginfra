import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Download, MapPin, MessageCircle, X, ZoomIn,
} from 'lucide-react';
import { OwnBadge, PartnerBadge, Reveal, Eyebrow, SoldBadge } from '../components/ui';
import { EnquiryForm } from '../components/EnquiryForm';
import { PropertyCard } from '../components/PropertyCard';
import { useStore } from '../store/useStore';
import { videoEmbedUrl } from '../lib/media';
import { formatPrice } from '../lib/utils';

const Gallery = ({ images, name }: { images: string[]; name: string }) => {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const next = () => setActive((a) => (a + 1) % images.length);
  const prev = () => setActive((a) => (a - 1 + images.length) % images.length);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <>
      <div className="img-grade relative aspect-[16/10] overflow-hidden bg-ink">
        <AnimatePresence mode="wait">
          <motion.img
            key={active}
            src={images[active]}
            alt={`${name} — photo ${active + 1} of ${images.length}`}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>
        <button
          onClick={prev}
          className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-ivory/30 bg-ink/60 text-ivory backdrop-blur transition-colors hover:bg-gold hover:text-ink sm:left-4 sm:h-11 sm:w-11"
          aria-label="Previous photo"
        >
          <ChevronLeft size={20} strokeWidth={1.25} />
        </button>
        <button
          onClick={next}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-ivory/30 bg-ink/60 text-ivory backdrop-blur transition-colors hover:bg-gold hover:text-ink sm:right-4 sm:h-11 sm:w-11"
          aria-label="Next photo"
        >
          <ChevronRight size={20} strokeWidth={1.25} />
        </button>
        <button
          onClick={() => setLightbox(true)}
          className="absolute bottom-3 right-3 flex items-center gap-2 border border-ivory/30 bg-ink/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ivory backdrop-blur transition-colors hover:bg-gold hover:text-ink sm:bottom-4 sm:right-4"
        >
          <ZoomIn size={14} strokeWidth={1.25} /> <span className="hidden sm:inline">View Full Screen</span>
        </button>
        <span className="absolute bottom-4 left-4 text-[11px] tracking-[0.2em] text-ivory/80">
          {active + 1} / {images.length}
        </span>
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-5 sm:gap-2">
          {images.map((img, i) => (
            <button
              key={img + i}
              onClick={() => setActive(i)}
              className={`aspect-[4/3] overflow-hidden border-2 transition-colors ${
                i === active ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
              aria-label={`View photo ${i + 1}`}
            >
              <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-[180] flex items-center justify-center bg-ink/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${name} photo gallery`}
          >
            <button onClick={() => setLightbox(false)} className="absolute right-5 top-5 text-ivory" aria-label="Close gallery">
              <X size={30} strokeWidth={1.25} />
            </button>
            <button onClick={prev} className="absolute left-4 text-ivory/70 hover:text-gold" aria-label="Previous photo">
              <ChevronLeft size={40} strokeWidth={1.25} />
            </button>
            <motion.img
              key={active}
              src={images[active]}
              alt={`${name} — enlarged photo ${active + 1}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[85vh] max-w-full object-contain"
            />
            <button onClick={next} className="absolute right-4 text-ivory/70 hover:text-gold" aria-label="Next photo">
              <ChevronRight size={40} strokeWidth={1.25} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const ProjectDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const properties = useStore((s) => s.properties);
  const settings = useStore((s) => s.settings);
  const ready = useStore((s) => s.ready);
  const p = properties.find((x) => x.slug === slug && x.published);
  const videos = p?.videos ?? [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!ready) {
    return (
      <div className="flex min-h-[70vh] items-center bg-ivory pt-32">
        <div className="container-shell text-center">
          <p className="font-serif text-3xl text-ink">Loading project…</p>
        </div>
      </div>
    );
  }

  if (!p) {
    return (
      <div className="flex min-h-[70vh] items-center bg-ivory pt-32">
        <div className="container-shell text-center">
          <h1 className="font-serif text-4xl text-ink">Project not found.</h1>
          <p className="mt-3 text-charcoal-soft">It may have been unpublished or renamed.</p>
          <Link to="/projects" className="btn-primary mt-8 inline-flex">
            <span>Back to All Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  const own = p.category === 'own';
  const similar = properties
    .filter((x) => x.published && x.id !== p.id && (x.type === p.type || x.city === p.city))
    .slice(0, 3);

  const facts: [string, string][] = [
    ['Property Type', p.type],
    ['Status', p.sold ? `${p.status} · Sold` : p.status],
    ['Size Range', p.sizeRange],
    ['Configuration', p.configuration],
    ['Starting Price', formatPrice(p.priceFrom)],
    ['Location', `${p.area}, ${p.city}`],
    ...(p.reraNo ? ([['RERA / Approval No.', p.reraNo]] as [string, string][]) : []),
    ...(own ? ([['Developed By', 'SG INFRA PROJECTS']] as [string, string][]) : ([['Developer', p.developerName ?? '—']] as [string, string][])),
  ];

  const waText = encodeURIComponent(`Hello SG INFRA PROJECTS, I am interested in ${p.name} (${p.area}, ${p.city}). Please share details.`);

  return (
    <>
      <section className="bg-ink pt-28">
        <div className="container-shell pb-8">
          <Link to="/projects" className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-ivory/60 transition-colors hover:text-gold">
            <ArrowLeft size={14} strokeWidth={1.25} /> All Projects
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {own ? <OwnBadge /> : <PartnerBadge developer={p.developerName} />}
            {p.sold && <SoldBadge />}
            <span className="border border-ivory/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory/80">
              {p.status}
            </span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-3xl font-serif text-4xl text-ivory md:text-6xl"
          >
            {p.name}
          </motion.h1>
          <p className="mt-4 flex items-center gap-2 text-[15px] text-ivory/70">
            <MapPin size={15} strokeWidth={1.25} className="text-gold" /> {p.area}, {p.city}
          </p>
        </div>
      </section>

      {p.images.length > 0 && (
        <section className="bg-ivory pb-10 pt-10">
          <div className="container-shell">
            <Reveal>
              <Gallery images={p.images} name={p.name} />
            </Reveal>
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className="bg-ivory pb-4 pt-6">
          <div className="container-shell">
            <Reveal>
              <Eyebrow>Project Films</Eyebrow>
              <div className="mt-6 grid gap-6">
                {videos.map((url, index) => {
                  const embed = videoEmbedUrl(url);
                  return embed ? (
                    <iframe
                      key={url + index}
                      src={embed}
                      title={`${p.name} film ${index + 1}`}
                      className="aspect-video w-full border border-stone-dark bg-ink"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video key={url + index} src={url} controls className="aspect-video w-full border border-stone-dark bg-ink" />
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <section className="bg-ivory">
        <div className="container-shell grid gap-14 pb-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="font-serif text-3xl text-ink md:text-4xl">About this project</h2>
              <p className="mt-6 text-[16px] leading-[1.85] text-charcoal">{p.description}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-12">
                <Eyebrow>Key Facts</Eyebrow>
                <dl className="mt-6 grid gap-px border border-stone-dark bg-stone-dark sm:grid-cols-2">
                  {facts.map(([k, v]) => (
                    <div key={k} className="bg-white/60 px-5 py-4">
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal-soft/70">{k}</dt>
                      <dd className="mt-1.5 text-[15px] font-medium text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>

            {p.amenities.length > 0 && (
              <Reveal delay={0.15}>
                <div className="mt-12">
                  <Eyebrow>Amenities & Specifications</Eyebrow>
                  <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {p.amenities.map((a) => (
                      <li key={a} className="flex items-start gap-3 border-b border-stone py-2.5 text-[15px] text-charcoal">
                        <CheckCircle2 size={16} strokeWidth={1.25} className="mt-0.5 shrink-0 text-gold" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            {p.highlights.length > 0 && (
              <Reveal delay={0.2}>
                <div className="mt-12 border border-gold/40 bg-ivory-warm p-8">
                  <Eyebrow>Highlights</Eyebrow>
                  <ul className="mt-4 space-y-2.5">
                    {p.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3 font-serif text-xl text-ink">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-gold" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            <Reveal delay={0.25}>
              <div className="mt-12">
                <Eyebrow>Location</Eyebrow>
                <div className="mt-5 flex flex-col items-start justify-between gap-4 border border-stone-dark bg-white/50 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-serif text-2xl text-ink">{p.area}</p>
                    <p className="text-[14px] text-charcoal-soft">{p.city}, Telangana</p>
                  </div>
                  {p.mapUrl && (
                    <a href={p.mapUrl} target="_blank" rel="noreferrer" className="link-underline">
                      Open in Google Maps <ArrowRight size={13} strokeWidth={1.25} />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal delay={0.1}>
                <div className={`border p-5 sm:p-8 ${own ? 'border-gold/50 bg-ivory-warm' : 'border-stone-dark bg-white/50'}`}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal-soft">Starting From</p>
                  <p className="mt-2 font-serif text-4xl text-ink sm:text-5xl">{formatPrice(p.priceFrom)}</p>
                  <p className="mt-2 text-[13px] text-charcoal-soft">{p.sizeRange} · {p.type}</p>
                  <div className="mt-7">
                    <EnquiryForm propertyRef={p.slug} heading="Enquire about this project" compact />
                  </div>
                  <div className="mt-7 space-y-3 border-t border-stone pt-6">
                    <a
                      href={p.brochureUrl && p.brochureUrl !== '#' ? p.brochureUrl : '#'}
                      onClick={(e) => {
                        if (!p.brochureUrl || p.brochureUrl === '#') {
                          e.preventDefault();
                        }
                      }}
                      className="btn-solid w-full"
                    >
                      <Download size={14} strokeWidth={1.25} className="mr-2 inline" /> Download Brochure
                    </a>
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 border border-emerald-deep bg-emerald-deep/5 px-4 py-3.5 text-center text-[11px] font-semibold uppercase leading-snug tracking-[0.08em] text-emerald-deep transition-colors duration-500 hover:bg-emerald-deep hover:text-ivory sm:text-[12px] sm:tracking-[0.14em]"
                    >
                      <MessageCircle size={15} strokeWidth={1.25} /> WhatsApp About This Project
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="border-t border-stone bg-stone">
          <div className="container-shell py-20">
            <Eyebrow>You May Also Like</Eyebrow>
            <h2 className="mt-4 font-serif text-3xl text-ink md:text-4xl">Similar projects</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((s, i) => (
                <PropertyCard key={s.id} p={s} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
