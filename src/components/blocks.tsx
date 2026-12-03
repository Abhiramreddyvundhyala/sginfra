import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Eyebrow, Reveal, Section, SectionHead, Stat } from './ui';
import { useStore } from '../store/useStore';
import { testimonialsSeed } from '../data/seed';

export const TrustStrip = () => {
  const stats = useStore((s) => s.settings.stats);
  return (
    <div className="border-y border-stone bg-ivory-warm">
      <div className="container-shell grid grid-cols-2 gap-10 py-14 lg:grid-cols-4 lg:py-16">
        {stats.map((s, i) => (
          <Reveal key={s.label + i} delay={i * 0.08}>
            <Stat value={s.value} suffix={s.suffix} label={s.label} />
          </Reveal>
        ))}
      </div>
    </div>
  );
};

export const Testimonials = () => (
  <Section tone="ivory">
    <SectionHead
      eyebrow="Client Voices"
      title={<>Relationships, <em className="not-italic text-gold-dim">in their words</em></>}
      intro="Words from families and investors who bought with SG INFRA PROJECTS."
    />
    <div className="mt-14 grid gap-6 lg:grid-cols-3">
      {testimonialsSeed.map((t, i) => (
        <Reveal key={t.name} delay={i * 0.1}>
          <figure className="flex h-full flex-col border border-stone-dark bg-white/50 p-8">
            <span className="font-serif text-6xl leading-none text-gold">“</span>
            <blockquote className="mt-2 flex-1 text-[15px] leading-[1.8] text-charcoal">{t.quote}</blockquote>
            <figcaption className="mt-6 border-t border-stone pt-5">
              <p className="font-serif text-xl text-ink">{t.name}</p>
              <p className="mt-1 text-[12px] uppercase tracking-[0.14em] text-charcoal-soft">{t.detail}</p>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  </Section>
);

const SERVICES = ['Real Estate', 'Construction', 'Property Development', 'Investments', 'Marketing', 'Advisory'];

export const ServicesStrip = () => (
  <Section tone="emerald">
    <SectionHead
      dark
      eyebrow="What We Do"
      title={<>One partner, <em className="not-italic text-gold-bright">six disciplines</em></>}
      intro="SG INFRA PROJECTS covers the full arc of property — from land identification to registration, from marketing to long-term advisory."
    />
    <div className="mt-14 grid border-t border-ivory/15 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map((s, i) => (
        <Reveal key={s} delay={i * 0.06}>
          <div className="group flex items-baseline gap-4 border-b border-ivory/15 py-7 pr-6">
            <span className="font-serif text-lg text-gold">{String(i + 1).padStart(2, '0')}</span>
            <span className="font-serif text-2xl text-ivory transition-colors duration-500 group-hover:text-gold-bright">{s}</span>
          </div>
        </Reveal>
      ))}
    </div>
  </Section>
);

export const CTABand = () => (
  <section className="relative overflow-hidden bg-ink">
    <div
      className="absolute inset-0 opacity-25"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/39395666/pexels-photo-39395666.jpeg?auto=compress&cs=tinysrgb&w=1600')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      aria-hidden="true"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/60 to-ink" aria-hidden="true" />
    <div className="container-shell relative py-24 text-center lg:py-32">
      <Reveal>
        <div className="flex justify-center">
          <Eyebrow dark>Begin the Conversation</Eyebrow>
        </div>
        <h2 className="mx-auto mt-6 max-w-3xl text-4xl text-ivory md:text-5xl lg:text-6xl">
          The right property decision starts with the <em className="not-italic text-gold-bright">right conversation</em>.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[16px] leading-[1.7] text-ivory/70">
          Talk to an SG INFRA advisor — no obligation, no pressure. Just honest guidance on where your next step should be.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/contact" className="btn-ghost-dark">
            <span>Talk to an Advisor</span>
          </Link>
          <Link to="/projects" className="btn-primary">
            <span>Explore Projects</span>
          </Link>
        </div>
      </Reveal>
    </div>
  </section>
);

export const PageHero = ({
  eyebrow,
  title,
  intro,
  image,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image: string;
}) => (
  <section className="relative flex min-h-[52vh] items-end overflow-hidden bg-ink pt-32">
    <div
      className="absolute inset-0"
      style={{ backgroundImage: `url('${image}')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      aria-hidden="true"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" aria-hidden="true" />
    <motion.div
      className="container-shell relative pb-16"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      <Eyebrow dark>{eyebrow}</Eyebrow>
      <h1 className="mt-5 max-w-3xl text-4xl text-ivory md:text-6xl">{title}</h1>
      {intro && <p className="mt-5 max-w-2xl text-[16px] leading-[1.7] text-ivory/75">{intro}</p>}
    </motion.div>
  </section>
);

export const JourneyRow = () => {
  const steps = ['Consult', 'Shortlist', 'Site Visit', 'Verify Documents', 'Book', 'Registration & After-Sales'];
  return (
    <ol className="mt-14 grid gap-px border border-stone-dark bg-stone-dark sm:grid-cols-2 lg:grid-cols-6">
      {steps.map((s, i) => (
        <li key={s} className="bg-ivory p-6">
          <span className="font-serif text-3xl text-gold">{String(i + 1).padStart(2, '0')}</span>
          <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-ink">{s}</p>
        </li>
      ))}
    </ol>
  );
};

export const OfferList = () => {
  const rows = [
    ['Open Plots & Residential Ventures', 'Clear-titled, approved layouts in evaluated growth corridors.'],
    ['Apartments & Flats', 'Ready and under-construction homes across Nirmal and Hyderabad.'],
    ['Under-Construction Projects', 'Curated projects with stage-wise construction transparency.'],
    ['Independent Houses', 'Private homes and gated rows for families who want their own roof.'],
    ['Premium Villas', 'Low-density villa enclaves with private gardens and club access.'],
    ['Residential & Commercial Investment Opportunities', 'Income-generating and appreciation-led assets, evaluated first.'],
    ['Land Development & Joint Ventures', 'Landowner JV structuring and development advisory.'],
    ['Property Marketing & Real Estate Consulting', 'Sales, marketing and advisory for developers and landowners.'],
  ];
  return (
    <div className="mt-16 grid border-t border-stone-dark md:grid-cols-2">
      {rows.map(([title, desc], i) => (
        <Reveal key={title} delay={Math.min(i * 0.05, 0.25)}>
          <Link
            to="/projects"
            className="group flex items-start gap-6 border-b border-stone-dark py-7 pr-4 transition-colors duration-500 hover:bg-white/40"
          >
            <span className="numeral-outline font-serif text-5xl leading-none">{String(i + 1).padStart(2, '0')}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-[22px] leading-snug text-ink transition-colors duration-500 group-hover:text-gold-dim">
                {title}
              </span>
              <span className="mt-1.5 block text-[14px] leading-[1.7] text-charcoal-soft">{desc}</span>
            </span>
            <ArrowRight
              size={20}
              strokeWidth={1.25}
              className="mt-2 shrink-0 -translate-x-2 text-gold opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
            />
          </Link>
        </Reveal>
      ))}
    </div>
  );
};

export const TestimonialBand = () => null;
