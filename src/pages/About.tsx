import { Link } from 'react-router-dom';
import { ArrowRight, Landmark, LineChart, ShieldCheck, Users } from 'lucide-react';
import { PageHero, CTABand } from '../components/blocks';
import { Eyebrow, Reveal, Section, SectionHead } from '../components/ui';
import { TrustStrip, JourneyRow } from '../components/blocks';

const pillars = [
  {
    icon: ShieldCheck,
    title: 'Trust',
    copy: 'Our first project was sold almost entirely through word of mouth. That is still true today — relationships measured in decades, not transactions, and referrals we consider our loudest marketing.',
  },
  {
    icon: LineChart,
    title: 'Transparency',
    copy: 'Documents are verified before you ask. Prices are disclosed upfront. Timelines are stated in writing. If a title has an issue, we tell you before you fall in love with the plot.',
  },
  {
    icon: Landmark,
    title: 'Genuine Property Options',
    copy: 'Every project — our own or a partner\'s — is evaluated on title clarity, approval status, connectivity and long-term value. If we would not buy it ourselves, we will not show it to you.',
  },
  {
    icon: Users,
    title: 'Customer Support',
    copy: 'One advisor stays with you from the first consultation through registration and after-sales support. You never have to repeat your story to a new desk.',
  },
];

export const WhySGInfra = () => (
  <>
    <PageHero
      eyebrow="Why SG INFRA"
      title="Because a property decision is really a trust decision."
      intro="Anyone can list properties. We believe our job is to filter, verify, and stand beside you until the keys — or the registration papers — are in your hands."
      image="https://images.pexels.com/photos/39395668/pexels-photo-39395668.jpeg?auto=compress&cs=tinysrgb&w=1600"
    />

    <Section>
      <div className="grid gap-px border border-stone-dark bg-stone-dark md:grid-cols-2">
        {pillars.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08} className="h-full">
            <div className="relative flex h-full flex-col bg-ivory p-10 lg:p-14">
              <span className="numeral-outline absolute right-8 top-8 font-serif text-7xl leading-none">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p.icon size={30} strokeWidth={1.25} className="text-gold" />
              <h2 className="mt-6 font-serif text-3xl text-ink">{p.title}</h2>
              <p className="mt-4 max-w-md text-[15px] leading-[1.8] text-charcoal-soft">{p.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-24">
        <SectionHead
          eyebrow="Our Buying Journey"
          title={<>Six steps, <em className="not-italic text-gold-dim">zero surprises</em></>}
          intro="Every SG INFRA engagement follows the same disciplined path — whether it is a ₹7 lakh plot or a ₹2 crore villa."
        />
        <JourneyRow />
      </div>
    </Section>

    <CTABand />
  </>
);

export const About = () => (
  <>
    <PageHero
      eyebrow="About SG INFRA PROJECTS"
      title="A growing company with an old-fashioned idea: keep your word."
      intro="Real estate, construction, property development, investments, marketing and advisory — brought together under one roof in Nirmal and Hyderabad."
      image="https://images.pexels.com/photos/33650448/pexels-photo-33650448.jpeg?auto=compress&cs=tinysrgb&w=1600"
    />

    <TrustStrip />

    <Section>
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow>Who We Are</Eyebrow>
            <blockquote className="mt-7 border-l-2 border-gold pl-6 font-serif text-[clamp(26px,3vw,36px)] leading-[1.3] text-ink">
              “From identifying the right property to guiding customers through the buying process — simple, secure, and rewarding.”
            </blockquote>
            <div className="mt-8 space-y-5 text-[16px] leading-[1.85] text-charcoal">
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
          </Reveal>
        </div>
        <div className="lg:col-span-5">
          <Reveal delay={0.15}>
            <div className="img-grade relative overflow-hidden">
              <img
                src="https://images.pexels.com/photos/11201060/pexels-photo-11201060.jpeg?auto=compress&cs=tinysrgb&w=900"
                alt="Aerial view of a residential development along a natural landscape"
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="mt-6 border border-gold/40 bg-ivory-warm p-6">
              <p className="font-serif text-2xl text-ink">Nirmal → Hyderabad</p>
              <p className="mt-2 text-[14px] leading-[1.7] text-charcoal-soft">
                From our home market in Nirmal to the growth corridors of Hyderabad — two cities, one standard of
                diligence.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>

    <Section tone="stone">
      <SectionHead
        eyebrow="Vision & Mission"
        title={<>What we hold ourselves to</>}
        align="center"
      />
      <div className="mx-auto mt-14 grid max-w-4xl gap-px border border-stone-dark bg-stone-dark md:grid-cols-2">
        {[
          ['Our Vision', 'To become a trusted and recognized real estate brand, known for quality developments, genuine opportunities, customer satisfaction, and lasting relationships.'],
          ['Our Mission', 'To provide transparent property solutions, reliable guidance, and valuable real estate investment opportunities while building trust with every customer.'],
        ].map(([label, text], i) => (
          <Reveal key={label} delay={i * 0.1} className="h-full">
            <div className="flex h-full flex-col bg-ivory p-10">
              <Eyebrow>{label}</Eyebrow>
              <p className="mt-6 flex-1 font-serif text-[22px] leading-[1.45] text-ink">“{text}”</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2}>
        <div className="mx-auto mt-12 max-w-4xl border border-gold/40 bg-white/50 p-10 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dim">Our Promise</p>
          <p className="mt-4 font-serif text-[clamp(24px,3vw,34px)] leading-[1.35] text-ink">
            Your Property. Your Investment. <em className="not-italic text-gold-dim">Our Commitment.</em>
          </p>
          <Link to="/projects" className="link-underline mt-7">
            Explore Our Projects <ArrowRight size={14} strokeWidth={1.25} />
          </Link>
        </div>
      </Reveal>
    </Section>

    <CTABand />
  </>
);
