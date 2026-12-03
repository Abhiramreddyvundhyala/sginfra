import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, ChevronDown } from 'lucide-react';
import { PageHero, CTABand } from '../components/blocks';
import { Eyebrow, Reveal, Section, SectionHead } from '../components/ui';
import { EnquiryForm } from '../components/EnquiryForm';

const HYDERABAD_POINTS = [
  ['NH-44 Growth Corridor', 'The Nirmal–Hyderabad artery continues to attract logistics, warehousing and residential demand year after year.'],
  ['ORR & Regional Ring Road', 'Hyderabad\'s ring-road planning keeps pushing structured growth into new corridors — early land positioning has historically rewarded patience.'],
  ['Employment Magnet', 'Pharma, IT and financial-services employment keeps rental and ownership demand resilient across price segments.'],
  ['Relatively Affordable Entry', 'Compared with metros, Telangana corridors still offer accessible ticket sizes with meaningful upside.'],
];

const INVESTMENT_OPTIONS = [
  ['Open Plots', 'The classic Telangana wealth builder — low maintenance, clear appreciation, easy exit.'],
  ['Villas', 'End-use plus appreciation; strong demand from upgrading families in Hyderabad.'],
  ['Commercial', 'Income-generating suites with tenant covenants in established micro-markets.'],
  ['JV Land', 'For landowners — partner with developers to unlock value without selling outright.'],
];

const FAQS = [
  ['Is the ROI estimator accurate?', 'No — it is an illustrative calculator using a simple flat appreciation assumption. Real returns vary by location, approvals, holding period and market cycles. Always treat it as a conversation starter, not a promise.'],
  ['I am an NRI. Can I buy property in Telangana without visiting India?', 'Yes, in most cases. Residential and commercial property (not agricultural land) can be purchased remotely through a Power of Attorney. Our team coordinates documentation, registration and on-ground representation, with photo and video updates at every stage.'],
  ['What documents do you verify before showing a project?', 'Title deed and link documents, approval status (DTCP/HMDA/RERA as applicable), encumbrance certificate, layout approval and developer track record. We share our findings with you before you commit.'],
  ['Do you charge buyers a fee?', 'Our advisory is typically compensated by developers on partner projects. For direct advisory engagements we state any fee upfront, in writing — never as a surprise.'],
  ['Can you help with home loans?', 'Yes. We work with multiple banks and NBFCs and can introduce you to relationship managers who understand our projects, which usually speeds up sanction.'],
];

const ROIEstimator = () => {
  const [amount, setAmount] = useState(25);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(7);

  const future = useMemo(() => {
    const v = amount * 100000 * Math.pow(1 + rate / 100, years);
    return Math.round(v / 100000) * 100000;
  }, [amount, rate, years]);

  const fmt = (n: number) =>
    n >= 10000000 ? `₹${(n / 10000000).toFixed(2)} Cr` : `₹${(n / 100000).toFixed(1)} L`;

  const row = 'flex flex-col items-start gap-1 border-b border-ivory/10 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6';
  const slider = 'w-full accent-[#B89B5E]';

  return (
    <Reveal>
      <div className="border border-gold/40 bg-ink p-5 sm:p-8 lg:p-10">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-gold-bright">
          <Calculator size={15} strokeWidth={1.25} /> Illustrative Appreciation Estimator
        </p>
        <p className="mt-3 text-[13px] leading-[1.7] text-ivory/50">
          A simple flat-growth illustration — not a forecast or guarantee. Actual returns depend on location, approvals and market conditions.
        </p>
        <div className="mt-8 space-y-2">
          <div className={row}>
            <label htmlFor="roi-amount" className="text-[14px] text-ivory/80">Investment today</label>
            <span className="font-serif text-2xl text-gold-bright">₹{amount} Lakh</span>
          </div>
          <input id="roi-amount" type="range" min={5} max={200} step={5} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className={slider} />
          <div className={row}>
            <label htmlFor="roi-rate" className="text-[14px] text-ivory/80">Assumed annual appreciation</label>
            <span className="font-serif text-2xl text-gold-bright">{rate}%</span>
          </div>
          <input id="roi-rate" type="range" min={4} max={20} step={1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className={slider} />
          <div className={row}>
            <label htmlFor="roi-years" className="text-[14px] text-ivory/80">Holding period</label>
            <span className="font-serif text-2xl text-gold-bright">{years} yrs</span>
          </div>
          <input id="roi-years" type="range" min={1} max={20} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className={slider} />
        </div>
        <div className="mt-8 border border-gold/30 bg-ink-soft p-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/50">Estimated value after {years} years</p>
          <p className="mt-2 font-serif text-5xl text-ivory">{fmt(future)}</p>
        </div>
      </div>
    </Reveal>
  );
};

const FAQ = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-stone-dark">
      {FAQS.map(([q, a], i) => (
        <div key={q} className="border-b border-stone-dark">
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-6 py-6 text-left"
            aria-expanded={open === i}
          >
            <span className="font-serif text-xl text-ink md:text-2xl">{q}</span>
            <ChevronDown
              size={20}
              strokeWidth={1.25}
              className={`shrink-0 text-gold transition-transform duration-500 ${open === i ? 'rotate-180' : ''}`}
            />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <p className="pb-7 pr-10 text-[15px] leading-[1.8] text-charcoal-soft">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
};

export const InvestorCorner = () => (
  <>
    <PageHero
      eyebrow="Investor Corner"
      title="Where patient capital meets honest ground."
      intro="Plots, villas, commercial assets and joint ventures — evaluated for title, approvals and corridor growth before they ever reach this page."
      image="https://images.pexels.com/photos/36467743/pexels-photo-36467743.jpeg?auto=compress&cs=tinysrgb&w=1600"
    />

    <Section>
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead
            eyebrow="Why Hyderabad"
            title={<>A growth story you can <em className="not-italic text-gold-dim">drive through</em></>}
            intro="Hyderabad and its surrounding corridors — including our home district of Nirmal — offer a rare combination of affordability, infrastructure momentum and employment depth."
          />
          <div className="mt-10 space-y-0">
            {HYDERABAD_POINTS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="flex gap-4 border-b border-stone py-6 sm:gap-6">
                  <span className="numeral-outline shrink-0 font-serif text-4xl leading-none">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-serif text-2xl text-ink">{t}</h3>
                    <p className="mt-1.5 text-[14px] leading-[1.75] text-charcoal-soft">{d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5">
          <ROIEstimator />
        </div>
      </div>
    </Section>

    <Section tone="navy">
      <SectionHead
        dark
        eyebrow="Investment Avenues"
        title={<>Four ways to hold <em className="not-italic text-gold-bright">Telangana real estate</em></>}
      />
      <div className="mt-14 grid gap-px border border-ink-line bg-ink-line md:grid-cols-2 lg:grid-cols-4">
        {INVESTMENT_OPTIONS.map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.08} className="h-full">
            <div className="flex h-full flex-col bg-ink p-8">
              <span className="numeral-outline font-serif text-6xl leading-none">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-6 font-serif text-2xl text-ivory">{t}</h3>
              <p className="mt-3 text-[14px] leading-[1.75] text-ivory/60">{d}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-20 grid gap-14 lg:grid-cols-2">
        <div>
          <Eyebrow dark>For NRI Investors</Eyebrow>
          <h3 className="mt-5 font-serif text-3xl text-ivory md:text-4xl">Buying from abroad, without the anxiety.</h3>
          <ul className="mt-8 space-y-5">
            {[
              ['Guided Remote Process', 'Video site visits, digital documentation and courier-managed paperwork — you never need to fly in for paperwork.'],
              ['Documentation Support', 'PAN, PIO/OCI considerations, POA drafting and registration coordination handled end to end.'],
              ['Trusted On-Ground Representation', 'A named SG INFRA advisor physically verifies, photographs and reports — before and after purchase.'],
            ].map(([t, d]) => (
              <li key={t} className="border-l border-gold/50 pl-5">
                <p className="font-serif text-xl text-gold-bright">{t}</p>
                <p className="mt-1 text-[14px] leading-[1.75] text-ivory/65">{d}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Eyebrow dark>Property Consultation</Eyebrow>
          <h3 className="mt-5 font-serif text-3xl text-ivory md:text-4xl">Not sure where to begin? Start with a conversation.</h3>
          <p className="mt-5 text-[15px] leading-[1.8] text-ivory/65">
            A free, no-obligation consultation with an SG INFRA advisor. We map your goal — end use, income or
            appreciation — and suggest the two or three corridors that fit it honestly.
          </p>
          <div className="mt-8">
            <EnquiryForm dark heading="Book a Free Property Consultation" />
          </div>
        </div>
      </div>
    </Section>

    <Section>
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead
            eyebrow="Frequently Asked"
            title={<>Honest answers, <em className="not-italic text-gold-dim">before you ask</em></>}
          />
          <p className="mt-8 text-[15px] leading-[1.8] text-charcoal-soft">
            Have a question we have not covered? Call an advisor directly — we would rather over-explain than
            over-promise.
          </p>
        </div>
        <div className="lg:col-span-7">
          <Reveal delay={0.1}>
            <FAQ />
          </Reveal>
        </div>
      </div>
    </Section>

    <CTABand />
  </>
);
