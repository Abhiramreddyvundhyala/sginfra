import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { openStaffGate } from '../admin/session';
import { EASE } from './ui';

export const Monogram = ({ light = false }: { light?: boolean }) => (
  <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" fill="none" stroke="#B89B5E" strokeWidth="1.25" />
    <text x="24" y="29.5" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="19" fontWeight="600" fill={light ? '#F7F3EA' : '#0B1220'} textAnchor="middle">
      SG
    </text>
  </svg>
);

export const Wordmark = ({ light = false }: { light?: boolean }) => {
  const taps = useRef(0);
  const reset = useRef<number>();

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    taps.current += 1;
    window.clearTimeout(reset.current);
    reset.current = window.setTimeout(() => {
      taps.current = 0;
    }, 1600);
    if (taps.current < 5) return;
    event.preventDefault();
    taps.current = 0;
    openStaffGate();
  };

  return (
  <Link to="/" onClick={onClick} className="flex items-center gap-3" aria-label="SG INFRA PROJECTS — Home">
    <Monogram light={light} />
    <span className="leading-none">
      <span className={`block font-serif text-[18px] font-semibold tracking-[0.04em] sm:text-[22px] ${light ? 'text-ivory' : 'text-ink'}`}>
        SG INFRA
      </span>
      <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.28em] text-gold sm:tracking-[0.42em]">
        Projects
      </span>
    </span>
  </Link>
  );
};

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/why-sg-infra', label: 'Why SG INFRA' },
  { to: '/projects', label: 'Projects' },
  { to: '/investor-corner', label: 'Investor Corner' },
  { to: '/contact', label: 'Contact' },
];

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const settings = useStore((s) => s.settings);

  const isHome = pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] transition-all duration-700 ease-luxe ${
          transparent ? 'bg-transparent py-5' : 'border-b border-stone/70 bg-ivory/95 py-3 shadow-[0_1px_0_rgba(184,155,94,0.15)] backdrop-blur'
        }`}
      >
        <div className="container-shell flex items-center justify-between">
          <Wordmark light={transparent} />
          <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `relative text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 ${
                    transparent ? 'text-ivory/85 hover:text-gold-bright' : 'text-charcoal hover:text-gold-dim'
                  } ${isActive ? 'after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:bg-gold' : ''}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/contact"
              className={`hidden items-center gap-2 border px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-700 ease-luxe lg:inline-flex xl:px-5 xl:tracking-[0.16em] ${
                transparent
                  ? 'border-gold text-gold-bright hover:bg-gold hover:text-ink'
                  : 'border-gold text-gold-dim hover:bg-gold hover:text-ink'
              }`}
            >
              Book a Site Visit
              <ArrowUpRight size={14} strokeWidth={1.25} />
            </Link>
            <a
              href={`tel:${settings.phone.replace(/\s/g, '')}`}
              className={`hidden xl:inline-flex ${transparent ? 'text-ivory/85' : 'text-charcoal'}`}
              aria-label="Call us"
            >
              <Phone size={18} strokeWidth={1.25} />
            </a>
            <button
              onClick={() => setOpen(true)}
              className={`xl:hidden ${transparent ? 'text-ivory' : 'text-ink'}`}
              aria-label="Open menu"
            >
              <Menu size={26} strokeWidth={1.25} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[120] flex flex-col overflow-y-auto bg-ink"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="container-shell flex items-center justify-between py-5">
              <Wordmark light />
              <button onClick={() => setOpen(false)} className="text-ivory" aria-label="Close menu">
                <X size={28} strokeWidth={1.25} />
              </button>
            </div>
            <nav className="container-shell mt-10 flex flex-col gap-2" aria-label="Mobile">
              {NAV.map((n, i) => (
                <motion.div
                  key={n.to}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.7, ease: EASE }}
                >
                  <NavLink
                    to={n.to}
                    className={({ isActive }) =>
                      `block border-b border-ink-line py-3 font-serif text-3xl sm:py-4 sm:text-4xl ${isActive ? 'text-gold' : 'text-ivory'}`
                    }
                  >
                    {n.label}
                  </NavLink>
                </motion.div>
              ))}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                <Link to="/contact" className="btn-primary mt-8">
                  <span>Book a Site Visit</span>
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
