import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import { EASE, Eyebrow, Reveal, Section, SectionHead } from '../components/ui';
import { PropertyCard } from '../components/PropertyCard';
import { CTABand, OfferList, ServicesStrip, Testimonials, TrustStrip } from '../components/blocks';
import { usePublishedProperties, useStore } from '../store/useStore';
import { PROPERTY_TYPES } from '../data/types';

const HERO_IMG =
  'https://images.pexels.com/photos/39135603/pexels-photo-39135603.jpeg?auto=compress&cs=tinysrgb&w=1920';

const HERO_IMG_2 =
  'https://images.pexels.com/photos/740587/pexels-photo-740587.jpeg?auto=compress&cs=tinysrgb&w=1200';

const HEADLINE_LINES = ['Your Trusted', 'Property Partner'];

const SearchBar = () => {
  const navigate = useNavigate();
  const properties = usePublishedProperties();
  const [q, setQ] = useState({ location: '', type: '', budget: '' });

  const cities = Array.from(new Set(properties.map((p) => p.city)));

  const budgets = [
    ['', 'Any Budget'],
    ['2500000', 'Under ₹25 Lakh'],
    ['5000000', 'Under ₹50 Lakh'],
    ['10000000', 'Under ₹1 Crore'],
    ['20000000', 'Under ₹2 Crore'],
  ] as const;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.location) params.set('location', q.location);
    if (q.type) params.set('type', q.type);
    if (q.budget) params.set('budget', q.budget);
    navigate(`/projects?${params.toString()}`);
  };

  const select =
    'w-full appearance-none border border-ivory/20 bg-ink-soft/80 px-4 py-3.5 text-[14px] text-ivory backdrop-blur transition-colors focus:border-gold focus:outline-none';

  return (
    <form
      onSubmit={submit}
      className="relative z-10 mx-auto grid w-full max-w-4xl gap-px border border-ivory/15 bg-ivory/15 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Property search"
    >
      <select value={q.location} onChange={(e) => setQ({ ...q, location: e.target.value })} className={select} aria-label="Location">
        <option value="">Location — Any</option>
        {cities.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <select value={q.type} onChange={(e) => setQ({ ...q, type: e.target.value })} className={select} aria-label="Property type">
        <option value="">Property Type — Any</option>
        {PROPERTY_TYPES.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
      <select value={q.budget} onChange={(e) => setQ({ ...q, budget: e.target.value })} className={select} aria-label="Budget">
        {budgets.map(([v, l]) => (
          <option key={l} value={v}>{l}</option>
        ))}
      </select>
      <button
        type="submit"
        className="flex items-center justify-center gap-2 bg-gold px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.18em] text-ink transition-colors duration-500 hover:bg-gold-bright"
      >
        <Search size={15} strokeWidth={1.25} />
        Search
      </button>
      <ChevronDown className="pointer-events-none absolute -left-9 top-1/2 hidden -translate-y-1/2 text-ivory/40 lg:hidden" size={16} />
    </form>
  );
};

const Hero = () => (
  <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink">
    <motion.div
      className="absolute inset-0"
      initial={{ scale: 1.14 }}
      animate={{ scale: 1.2 }}
      transition={{ duration: 18, ease: EASE }}
      style={{
        backgroundImage: `url('${HERO_IMG}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      aria-hidden="true"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/55 to-ink" aria-hidden="true" />
    <div className="container-shell relative z-10 pb-28 pt-28 text-center sm:pb-36 sm:pt-32 lg:pb-40 lg:pt-36">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
        className="flex justify-center"
      >
        <Eyebrow dark>SG INFRA PROJECTS · Nirmal — Hyderabad</Eyebrow>
      </motion.div>
      <h1 className="mx-auto mt-8 font-serif text-[clamp(44px,9vw,96px)] leading-[1.05] tracking-[-0.01em] text-ivory">
        {HEADLINE_LINES.map((line, i) => (
          <span key={line} className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ delay: 0.45 + i * 0.18, duration: 1.1, ease: EASE }}
            >
              {i === 1 ? <em className="not-italic text-gold-bright">{line}</em> : line}
            </motion.span>
          </span>
        ))}
      </h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.9, ease: EASE }}
        className="mx-auto mt-7 max-w-xl text-[16px] leading-[1.7] tracking-[0.04em] text-ivory/75"
      >
        Building Trust. Creating Value. Securing Your Future.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.15, duration: 0.9, ease: EASE }}
        className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
      >
        <Link to="/projects" className="btn-ghost-dark">
          <span>Explore Projects</span>
        </Link>
        <Link to="/contact" className="btn-primary">
          <span>Talk to an Advisor</span>
        </Link>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.35, duration: 1, ease: EASE }}
        className="mt-16"
      >
        <SearchBar />
      </motion.div>
    </div>
    <motion.div
      className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-ivory/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2 }}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-2">
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <div className="h-10 w-px animate-scrollcue bg-gold/70" />
      </div>
    </motion.div>
  </section>
);

const AboutIntro = () => (
  <Section>
    <div className="grid items-start gap-14 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <Reveal>
          <Eyebrow>About SG INFRA PROJECTS</Eyebrow>
          <blockquote className="mt-7 border-l-2 border-gold pl-6 font-serif text-[clamp(26px,3.2vw,38px)] leading-[1.25] text-ink">
            “We make every real estate experience simple, secure, and rewarding.”
          </blockquote>
          <div className="mt-8 space-y-5 text-[16px] leading-[1.8] text-charcoal">
            <p>
              SG INFRA PROJECTS is a growing real estate and property development company committed to helping
              individuals, families, and investors make confident property decisions.
            </p>
            <p>
              With over a decade of experience in real estate, construction, and property marketing, we bring
              practical industry knowledge, market understanding, and customer-focused service to every opportunity.
            </p>
            <p>
              Our journey is built on trust, transparency, quality, and long-term relationships. From identifying the
              right property to guiding customers through the buying process, we aim to make every real estate
              experience simple, secure, and rewarding.
            </p>
          </div>
          <Link to="/about" className="link-underline mt-9">
            Read Our Full Story <ArrowRight size={14} strokeWidth={1.25} />
          </Link>
        </Reveal>
      </div>
      <div className="relative pb-16 sm:pb-20 lg:col-span-6">
        <Reveal delay={0.15} className="relative ml-auto w-[78%] sm:w-[86%]">
          <div className="img-grade relative overflow-hidden">
            <img
              src={HERO_IMG_2}
              alt="Contemporary hillside villas developed by SG INFRA PROJECTS"
              loading="lazy"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        </Reveal>
        <Reveal delay={0.3} className="absolute -bottom-10 left-0 w-[46%]">
          <div className="img-grade relative overflow-hidden border-4 border-ivory shadow-xl">
            <img
              src="https://images.pexels.com/photos/36777507/pexels-photo-36777507.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Elegant interior of an SG INFRA residence"
              loading="lazy"
              className="aspect-square w-full object-cover"
            />
          </div>
        </Reveal>
        <Reveal delay={0.4} className="absolute -top-6 right-2 lg:-right-4">
          <div className="border border-gold bg-ink px-6 py-5 text-center">
            <p className="font-serif text-4xl text-gold-bright">10+</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/70">Years</p>
          </div>
        </Reveal>
      </div>
    </div>
    <OfferList />
  </Section>
);

const Presence = () => (
  <Section tone="emerald">
    <div className="grid items-center gap-14 lg:grid-cols-2">
      <div>
        <SectionHead
          dark
          eyebrow="Our Presence"
          title={<>Operating in <em className="not-italic text-gold-bright">Hyderabad and Nirmal.</em></>}
          intro="With our roots in Nirmal and operations in Hyderabad, we connect customers with carefully evaluated property opportunities through our own developments and trusted developer partnerships."
        />
        <div className="mt-10 space-y-4">
          {[
            ['Hyderabad', 'Flats, under-construction flats, premium villas and property investment opportunities.'],
            ['Nirmal', 'Open plots, independent houses and residential ventures in our home market.'],
          ].map(([place, line], i) => (
            <Reveal key={place} delay={i * 0.08}>
              <div className="flex flex-col gap-1 border-l border-gold/50 pl-5 sm:flex-row sm:items-start sm:gap-4">
                <p className="font-serif text-xl text-gold-bright sm:w-36 sm:shrink-0">{place}</p>
                <p className="text-[14px] leading-[1.7] text-ivory/70">{line}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <Reveal delay={0.2}>
        <div className="border border-ivory/15 bg-ink/40 p-6 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-bright">How a decision is made</p>
          <ol className="mt-8 space-y-7">
            {[
              ['01', 'Walk the property', 'See the site, the access and the neighbourhood before any paperwork starts.'],
              ['02', 'Check what is promised', 'Title, approvals and the price are explained in plain language.'],
              ['03', 'Stay until registration', 'One advisor stays with you from the first visit through the sale deed.'],
            ].map(([n, title, line]) => (
              <li key={n} className="flex gap-4">
                <span className="font-serif text-2xl text-gold-bright">{n}</span>
                <div>
                  <p className="font-serif text-2xl text-ivory">{title}</p>
                  <p className="mt-1 text-[14px] leading-[1.7] text-ivory/70">{line}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </div>
  </Section>
);

const VisionMission = () => (
  <Section tone="stone">
    <SectionHead
      eyebrow="Vision & Mission"
      title={<>What we hold ourselves to</>}
      align="center"
      className="mx-auto"
    />
    <div className="mt-14 grid gap-px overflow-hidden border border-stone-dark bg-stone-dark md:grid-cols-2">
      {[
        [
          'Our Vision',
          'To become a trusted and recognized real estate brand, known for quality developments, genuine opportunities, customer satisfaction, and lasting relationships.',
        ],
        [
          'Our Mission',
          'To provide transparent property solutions, reliable guidance, and valuable real estate investment opportunities while building trust with every customer.',
        ],
      ].map(([label, text], i) => (
        <Reveal key={label} delay={i * 0.12} className="h-full">
          <div className="flex h-full flex-col bg-ivory p-10 lg:p-14">
            <Eyebrow>{label}</Eyebrow>
            <p className="mt-7 flex-1 font-serif text-[clamp(22px,2.4vw,30px)] leading-[1.4] text-ink">
              “{text}”
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  </Section>
);

const HomeProjects = () => {
  const properties = usePublishedProperties();
  const ready = useStore((state) => state.ready);
  const own = properties.filter((p) => p.category === 'own').slice(0, 3);
  const partner = properties.filter((p) => p.category === 'partner').slice(0, 3);

  return (
    <>
      <Section id="projects" tone="ivory">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            eyebrow="SG INFRA Signature"
            title={<>Our Signature <em className="not-italic text-gold-dim">Developments</em></>}
            intro="Developed by SG INFRA — land we chose, layouts we designed, construction we supervise. Our name is on every document."
          />
          <Reveal delay={0.2}>
            <Link to="/projects" className="link-underline">
              View All Projects <ArrowRight size={14} strokeWidth={1.25} />
            </Link>
          </Reveal>
        </div>
        {!ready && <p className="mt-8 text-[14px] text-charcoal-soft">Loading projects…</p>}
        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {own.map((p, i) => (
            <PropertyCard key={p.id} p={p} index={i} large />
          ))}
        </div>
      </Section>

      <Section tone="stone">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            eyebrow="Partner Developments"
            title={<>Trusted Developer <em className="not-italic text-gold-dim">Partnerships</em></>}
            intro="Projects we market and advise on in association with developers we have vetted over years — same diligence, same guidance."
          />
          <Reveal delay={0.2}>
            <Link to="/projects" className="link-underline">
              View All Projects <ArrowRight size={14} strokeWidth={1.25} />
            </Link>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {partner.map((p, i) => (
            <PropertyCard key={p.id} p={p} index={i} />
          ))}
        </div>
      </Section>
    </>
  );
};

const WhyBand = () => {
  const pillars = [
    ['Trust', 'Relationships measured in decades, not transactions. Our referrals are our loudest marketing.'],
    ['Transparency', 'Documents verified, prices disclosed, timelines stated. Nothing hidden in fine print.'],
    ['Genuine Property Options', 'Every project — ours or a partner\'s — is evaluated on title, approvals and location first.'],
    ['Customer Support', 'From first consultation to registration and beyond, one advisor stays with you.'],
  ];
  return (
    <Section tone="navy" id="why">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead
          dark
          eyebrow="Why Choose SG INFRA?"
          title={<>Four reasons families <em className="not-italic text-gold-bright">keep coming back</em></>}
        />
        <Reveal delay={0.2}>
          <Link to="/why-sg-infra" className="link-underline !text-gold">
            The Full Story <ArrowRight size={14} strokeWidth={1.25} />
          </Link>
        </Reveal>
      </div>
      <div className="mt-14 grid gap-px border border-ink-line bg-ink-line md:grid-cols-2 lg:grid-cols-4">
        {pillars.map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.08} className="h-full">
            <div className="flex h-full flex-col bg-ink p-8">
              <span className="numeral-outline font-serif text-6xl leading-none">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-6 font-serif text-2xl text-ivory">{t}</h3>
              <p className="mt-3 text-[14px] leading-[1.75] text-ivory/60">{d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
};

export const Home = () => {
  return (
    <>
      <Hero />
      <TrustStrip />
      <AboutIntro />
      <Presence />
      <VisionMission />
      <WhyBand />
      <HomeProjects />
      <ServicesStrip />
      <Testimonials />
      <CTABand />
    </>
  );
};
