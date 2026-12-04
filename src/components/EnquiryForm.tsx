import { useState, type FormEvent } from 'react';
import { useStore } from '../store/useStore';
import { useToast } from './overlays';
import { dbMessage } from '../lib/errors';
import { clip } from '../lib/guard';
import { indianMobile, internationalPhone, validEmail, validName } from '../lib/contact';
import { PROPERTY_TYPES, type Enquiry } from '../data/types';

const BUDGETS = ['Any', 'Under ₹25 Lakh', '₹25 Lakh – ₹50 Lakh', '₹50 Lakh – ₹1 Crore', '₹1 – 2 Crore', 'Above ₹2 Crore'];
const INTERESTS: string[] = [...PROPERTY_TYPES];

export const EnquiryForm = ({
  dark = false,
  propertyRef,
  heading = 'Enquire Now',
  compact = false,
}: {
  dark?: boolean;
  propertyRef?: string;
  heading?: string;
  compact?: boolean;
}) => {
  const addEnquiry = useStore((s) => s.addEnquiry);
  const toast = useToast();
  const [form, setForm] = useState({ name: '', phone: '', email: '', country: 'India', interest: INTERESTS[0], budget: BUDGETS[0], message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    const name = clip(form.name, 80);
    const email = clip(form.email, 120);
    const message = clip(form.message, 1000);
    const inIndia = !form.country.trim() || form.country.trim().toLowerCase() === 'india';
    if (!validName(name)) e.name = 'Enter a real name, using letters only.';
    if (inIndia ? !indianMobile(form.phone) : !internationalPhone(form.phone)) {
      e.phone = inIndia
        ? 'Enter a valid 10-digit Indian mobile number.'
        : 'Enter a valid phone number with the country code.';
    }
    if (email && !validEmail(email)) e.email = 'Enter a valid email address, such as name@example.com.';
    if (form.country.trim().length > 60) e.country = 'Please enter a shorter country name.';
    if (!INTERESTS.includes(form.interest)) e.interest = 'Please choose a property type.';
    if (!BUDGETS.includes(form.budget)) e.budget = 'Please choose a budget.';
    if (message.length > 1000) e.message = 'Please keep the message under 1000 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate() || sending) return;
    const inIndia = !form.country.trim() || form.country.trim().toLowerCase() === 'india';
    const phone = inIndia ? indianMobile(form.phone) : internationalPhone(form.phone);
    if (!phone) return;
    const enquiry: Enquiry = {
      id: crypto.randomUUID(),
      name: clip(form.name, 80),
      phone,
      email: clip(form.email, 120) || undefined,
      country: clip(form.country, 60) || undefined,
      interest: form.interest,
      budget: form.budget,
      message: clip(form.message, 1000) || undefined,
      propertyRef: propertyRef ? clip(propertyRef, 80) : undefined,
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    setSending(true);
    try {
      await addEnquiry(enquiry);
      setDone(true);
      toast('Thank you — your enquiry has been received.');
    } catch (error) {
      toast(dbMessage(error));
    } finally {
      setSending(false);
    }
  };

  const set = (k: keyof typeof form) => (ev: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: ev.target.value }));

  const inputCls = dark ? 'input-field-dark' : 'input-field';
  const err = (k: string) => (errors[k] ? <p className="mt-1.5 text-[12px] text-red-700">{errors[k]}</p> : null);

  if (done) {
    return (
      <div className={`border p-10 text-center ${dark ? 'border-gold/40 bg-ink-soft' : 'hairline bg-white/50'}`}>
        <p className={`font-serif text-3xl ${dark ? 'text-gold-bright' : 'text-ink'}`}>Thank you.</p>
        <p className={`mt-3 text-[15px] ${dark ? 'text-ivory/70' : 'text-charcoal-soft'}`}>
          Your enquiry has been received. An advisor will contact you shortly — usually within one working day.
        </p>
        <button
          onClick={() => {
            setDone(false);
            setForm({ name: '', phone: '', email: '', country: 'India', interest: INTERESTS[0], budget: BUDGETS[0], message: '' });
          }}
          className="link-underline mt-6"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <h3 className={`font-serif text-3xl ${dark ? 'text-ivory' : 'text-ink'}`}>{heading}</h3>
      <div className={`mt-6 grid gap-5 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-name">Full Name *</label>
          <input id="enq-name" className={inputCls} value={form.name} onChange={set('name')} placeholder="Your name" maxLength={80} autoComplete="name" />
          {err('name')}
        </div>
        <div>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-phone">Phone *</label>
          <input id="enq-phone" className={inputCls} value={form.phone} onChange={set('phone')} placeholder="98765 43210" maxLength={20} autoComplete="tel" inputMode="tel" />
          {err('phone')}
        </div>
        <div>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-email">Email</label>
          <input id="enq-email" type="email" className={inputCls} value={form.email} onChange={set('email')} placeholder="you@example.com" maxLength={120} autoComplete="email" />
          {err('email')}
        </div>
        <div>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-country">Country</label>
          <input id="enq-country" className={inputCls} value={form.country} onChange={set('country')} maxLength={60} autoComplete="country-name" />
          {err('country')}
        </div>
        <div>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-interest">Interest</label>
          <select id="enq-interest" className={inputCls} value={form.interest} onChange={set('interest')}>
            {INTERESTS.map((i) => <option key={i}>{i}</option>)}
          </select>
          {err('interest')}
        </div>
        <div>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-budget">Budget</label>
          <select id="enq-budget" className={inputCls} value={form.budget} onChange={set('budget')}>
            {BUDGETS.map((b) => <option key={b}>{b}</option>)}
          </select>
          {err('budget')}
        </div>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <label className={`field-label ${dark ? 'text-ivory/60' : ''}`} htmlFor="enq-msg">Message</label>
          <textarea id="enq-msg" rows={3} className={inputCls} value={form.message} onChange={set('message')} placeholder="Tell us what you are looking for…" maxLength={1000} />
          {err('message')}
        </div>
      </div>
      <button type="submit" disabled={sending} className={`${dark ? 'btn-ghost-dark' : 'btn-primary'} mt-7 w-full sm:w-auto disabled:opacity-60`}>
        <span>{sending ? 'Sending…' : 'Submit Enquiry'}</span>
      </button>
    </form>
  );
};
