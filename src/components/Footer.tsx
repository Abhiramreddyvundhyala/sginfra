import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bot, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Wordmark } from './Header';
import { offerRows } from '../data/seed';
import { PropertyChat } from './PropertyChat';

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L0 24l6.3-1.65a11.9 11.9 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.16-3.45-8.44zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.64-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.89-9.89 9.89zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
  </svg>
);

export const Footer = () => {
  const settings = useStore((s) => s.settings);

  return (
    <footer className="bg-ink text-ivory">
      <div className="container-shell py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Wordmark light />
            <p className="mt-6 max-w-xs text-[14px] leading-[1.8] text-ivory/60">
              Your Trusted Property Partner — Real Estate, Construction, Property Development, Investments, Marketing and Advisory.
            </p>
            <div className="mt-6 flex gap-4">
              {settings.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold hover:text-gold-bright"
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">Explore</h4>
            <ul className="mt-5 space-y-3 text-[14px]">
              {[
                ['Home', '/'],
                ['About Us', '/about'],
                ['Why SG INFRA', '/why-sg-infra'],
                ['Projects', '/projects'],
                ['Investor Corner', '/investor-corner'],
                ['Contact', '/contact'],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="text-ivory/70 transition-colors hover:text-gold-bright">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">Services</h4>
            <ul className="mt-5 space-y-3 text-[14px] text-ivory/70">
              {offerRows.slice(0, 6).map((o) => (
                <li key={o.title}>{o.title}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">Contact</h4>
            <ul className="mt-5 space-y-4 text-[14px] text-ivory/70">
              <li className="flex items-start gap-3">
                <Phone size={16} strokeWidth={1.25} className="mt-1 shrink-0 text-gold" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={16} strokeWidth={1.25} className="mt-1 shrink-0 text-gold" />
                <span>{settings.email}</span>
              </li>
              {settings.addresses.map((a) => (
                <li key={a} className="flex items-start gap-3">
                  <MapPin size={16} strokeWidth={1.25} className="mt-1 shrink-0 text-gold" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            <Link to="/contact" className="link-underline mt-6 !text-gold">
              Book a Site Visit <ArrowUpRight size={14} strokeWidth={1.25} />
            </Link>
          </div>
        </div>

        <div className="mt-14 border-t border-ink-line pt-8">
          <div className="flex flex-col justify-between gap-3 text-[12px] text-ivory/50 md:flex-row">
            <span>© {new Date().getFullYear()} SG INFRA PROJECTS. All rights reserved.</span>
            <span className="font-serif text-[15px] italic text-gold">Your Property. Your Investment. Our Commitment.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const FloatingActions = () => {
  const settings = useStore((s) => s.settings);
  const [chatOpen, setChatOpen] = useState(false);
  const wa = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hello SG INFRA PROJECTS, I would like to know more about your properties.')}`;

  return (
    <div className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-[110] flex flex-col items-end gap-2 sm:right-5">
      {chatOpen && (
        <div className="pointer-events-auto w-[min(22.5rem,calc(100vw-1.5rem))]">
          <PropertyChat onClose={() => setChatOpen(false)} />
        </div>
      )}
      <a
        href={`tel:${settings.phone.replace(/\s/g, '')}`}
        className="pointer-events-auto flex h-10 w-10 items-center justify-center border border-gold/60 bg-ink text-gold shadow-lg"
        aria-label="Call now"
      >
        <Phone size={16} strokeWidth={1.25} />
      </a>
      <a
        href={wa}
        target="_blank"
        rel="noreferrer"
        className="pointer-events-auto flex h-10 w-10 items-center justify-center bg-[#128C7E] text-white shadow-lg"
        aria-label="WhatsApp"
      >
        <WhatsAppIcon />
      </a>
      <button
        type="button"
        onClick={() => setChatOpen((open) => !open)}
        aria-expanded={chatOpen}
        aria-label="Chat now"
        className="pointer-events-auto flex h-10 w-10 items-center justify-center border border-gold bg-ink text-gold-bright shadow-lg"
      >
        <Bot size={16} strokeWidth={1.25} />
      </button>
    </div>
  );
};
