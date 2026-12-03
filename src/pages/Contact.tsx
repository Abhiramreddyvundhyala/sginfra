import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PageHero } from '../components/blocks';
import { Eyebrow, Reveal, Section } from '../components/ui';
import { EnquiryForm } from '../components/EnquiryForm';
import { useStore } from '../store/useStore';

export const Contact = () => {
  const settings = useStore((s) => s.settings);
  const wa = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hello SG INFRA PROJECTS, I would like to speak with an advisor.')}`;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Book a site visit. Or just ask us anything."
        intro="Walk into an office, call, WhatsApp, or leave an enquiry — an advisor responds within one working day."
        image="https://images.pexels.com/photos/40065479/pexels-photo-40065479.jpeg?auto=compress&cs=tinysrgb&w=1600"
      />

      <Section>
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <Eyebrow>Reach Us</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl text-ink md:text-5xl">
                We are easier to reach than most developers.
              </h2>
              <div className="mt-10 space-y-6">
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex items-start gap-4 border-b border-stone pb-6 transition-colors group">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/50 text-gold">
                    <Phone size={18} strokeWidth={1.25} />
                  </span>
                  <span>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal-soft">Call</span>
                    <span className="mt-1 block font-serif text-2xl text-ink group-hover:text-gold-dim">{settings.phone}</span>
                  </span>
                </a>
                <a href={wa} target="_blank" rel="noreferrer" className="flex items-start gap-4 border-b border-stone pb-6 transition-colors group">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-emerald-deep/50 text-emerald-deep">
                    <MessageCircle size={18} strokeWidth={1.25} />
                  </span>
                  <span>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal-soft">WhatsApp</span>
                    <span className="mt-1 block font-serif text-2xl text-ink group-hover:text-gold-dim">{settings.whatsapp}</span>
                  </span>
                </a>
                <a href={`mailto:${settings.email}`} className="flex items-start gap-4 border-b border-stone pb-6 transition-colors group">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/50 text-gold">
                    <Mail size={18} strokeWidth={1.25} />
                  </span>
                  <span>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal-soft">Email</span>
                    <span className="mt-1 block font-serif text-2xl text-ink group-hover:text-gold-dim">{settings.email}</span>
                  </span>
                </a>
                {settings.addresses.map((a) => (
                  <div key={a} className="flex items-start gap-4 border-b border-stone pb-6">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-stone-dark text-charcoal-soft">
                      <MapPin size={18} strokeWidth={1.25} />
                    </span>
                    <span className="pt-1.5 text-[14px] leading-[1.7] text-charcoal">{a}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.15}>
              <div className="border border-stone-dark bg-white/50 p-8 lg:p-12">
                <EnquiryForm heading="Book a Site Visit" />
              </div>
            </Reveal>
          </div>
        </div>
      </Section>
    </>
  );
};
