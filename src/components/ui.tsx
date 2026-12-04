import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

export const Reveal = ({
  children,
  delay = 0,
  className,
  y = 24,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.9, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

export const Eyebrow = ({ children, dark = false }: { children: ReactNode; dark?: boolean }) => (
  <p className={`eyebrow ${dark ? 'text-gold-bright' : ''}`}>{children}</p>
);

export const Section = ({
  children,
  className = '',
  id,
  tone = 'ivory',
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  tone?: 'ivory' | 'navy' | 'emerald' | 'stone';
}) => {
  const tones: Record<string, string> = {
    ivory: 'bg-ivory text-charcoal',
    navy: 'bg-ink text-ivory',
    emerald: 'bg-emerald-deep text-ivory',
    stone: 'bg-stone text-charcoal',
  };
  return (
    <section id={id} className={`${tones[tone]} ${className}`}>
      <div className="container-shell py-16 sm:py-20 md:py-28 lg:py-36">{children}</div>
    </section>
  );
};

export const SectionHead = ({
  eyebrow,
  title,
  intro,
  dark = false,
  align = 'left',
  className = '',
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  dark?: boolean;
  align?: 'left' | 'center';
  className?: string;
}) => (
  <Reveal className={`${align === 'center' ? 'text-center mx-auto' : ''} max-w-3xl ${className}`}>
    <div className={align === 'center' ? 'flex justify-center' : ''}>
      <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
    </div>
    <h2
      className={`mt-5 text-4xl md:text-5xl lg:text-[56px] ${dark ? 'text-ivory' : 'text-ink'}`}
    >
      {title}
    </h2>
    {intro && (
      <p className={`mt-6 text-[16px] leading-[1.7] max-w-2xl ${align === 'center' ? 'mx-auto' : ''} ${dark ? 'text-ivory/70' : 'text-charcoal-soft'}`}>
        {intro}
      </p>
    )}
  </Reveal>
);

export const Stat = ({ value, suffix, label, dark = false }: { value: number | string; suffix?: string; label: string; dark?: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const numeric = typeof value === 'number' ? value : parseInt(String(value).replace(/\D/g, ''), 10);
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: 1800, bounce: 0 });

  useEffect(() => {
    if (inView && !isNaN(numeric)) mv.set(numeric);
  }, [inView, numeric, mv]);

  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[data-count]');
    if (!el || isNaN(numeric)) return;
    const unsub = spring.on('change', (v) => {
      if (el) el.textContent = String(Math.round(v));
    });
    return unsub;
  }, [spring, numeric]);

  const isNaNVal = isNaN(numeric);

  return (
    <div ref={ref} className="text-center md:text-left">
      <div className={`font-serif text-5xl md:text-6xl lg:text-7xl ${dark ? 'text-ivory' : 'text-ink'}`}>
        {isNaNVal ? (
          value
        ) : (
          <>
            <span data-count>0</span>
            {suffix}
          </>
        )}
      </div>
      <div className={`mt-3 text-[11px] uppercase tracking-[0.18em] font-semibold ${dark ? 'text-gold-bright' : 'text-gold-dim'}`}>
        {label}
      </div>
    </div>
  );
};

export const OwnBadge = () => (
  <span className="inline-flex items-center gap-2 border border-gold bg-ink px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
    SG INFRA Signature
  </span>
);

export const SoldBadge = () => (
  <span className="inline-flex items-center border border-red-800 bg-red-700 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
    Sold
  </span>
);

export const PartnerBadge = ({ developer }: { developer?: string }) => (
  <span className="inline-flex items-center gap-2 border border-ink/20 bg-stone px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink">
    Partner Project{developer ? ` · ${developer}` : ''}
  </span>
);
