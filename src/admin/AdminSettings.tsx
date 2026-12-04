import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { useStore } from '../store/useStore';
import { useToast } from '../components/overlays';
import { dbMessage } from '../lib/errors';
import type { SiteSettings } from '../data/types';

export const AdminSettings = () => {
  const settings = useStore((s) => s.settings);
  const ready = useStore((s) => s.ready);
  const updateSettings = useStore((s) => s.updateSettings);
  const toast = useToast();
  const [draft, setDraft] = useState<SiteSettings>(JSON.parse(JSON.stringify(settings)));
  const [synced, setSynced] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!ready || synced) return;
    setDraft(JSON.parse(JSON.stringify(settings)) as SiteSettings);
    setSynced(true);
  }, [ready, synced, settings]);

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateSettings(draft);
      toast('Settings saved — the website reflects them immediately.');
    } catch (error) {
      toast(dbMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Settings">
      <div className="max-w-3xl space-y-10">
        <section>
          <h2 className="font-serif text-2xl text-ink">Hero Statistics</h2>
          <p className="mt-1 text-[13px] text-charcoal-soft">Shown in the trust strip on the Home and About pages. Marked as sample values — replace with your real numbers.</p>
          <div className="mt-5 space-y-4">
            {draft.stats.map((s, i) => (
              <div key={i} className="grid grid-cols-1 items-end gap-3 border border-stone-dark bg-white/60 p-4 sm:grid-cols-[90px_90px_1fr]">
                <div>
                  <label className="field-label" htmlFor={`stat-v-${i}`}>Value</label>
                  <input id={`stat-v-${i}`} className="input-field" value={s.value} onChange={(e) => set('stats', draft.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                </div>
                <div>
                  <label className="field-label" htmlFor={`stat-s-${i}`}>Suffix</label>
                  <input id={`stat-s-${i}`} className="input-field" value={s.suffix} onChange={(e) => set('stats', draft.stats.map((x, j) => (j === i ? { ...x, suffix: e.target.value } : x)))} />
                </div>
                <div>
                  <label className="field-label" htmlFor={`stat-l-${i}`}>Label</label>
                  <input id={`stat-l-${i}`} className="input-field" value={s.label} onChange={(e) => set('stats', draft.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                </div>
                {draft.stats.length > 1 && (
                  <button onClick={() => set('stats', draft.stats.filter((_, j) => j !== i))} className="justify-self-end text-charcoal-soft hover:text-red-700 sm:col-span-3" aria-label="Remove stat">
                    <Trash2 size={14} strokeWidth={1.25} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => set('stats', [...draft.stats, { value: '0', suffix: '+', label: 'New Stat' }])}
              className="flex items-center gap-2 border border-stone-dark px-4 py-2.5 text-[12px] font-semibold text-charcoal-soft hover:border-gold"
            >
              <Plus size={13} strokeWidth={1.25} /> Add Statistic
            </button>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="set-phone">Phone</label>
            <input id="set-phone" className="input-field" value={draft.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" />
          </div>
          <div>
            <label className="field-label" htmlFor="set-wa">WhatsApp Number</label>
            <input id="set-wa" className="input-field" value={draft.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="+91 XXXXX XXXXX" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="set-email">Email</label>
            <input id="set-email" className="input-field" value={draft.email} onChange={(e) => set('email', e.target.value)} />
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink">Office Addresses</h2>
          <div className="mt-5 space-y-3">
            {draft.addresses.map((a, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="input-field"
                  value={a}
                  onChange={(e) => set('addresses', draft.addresses.map((x, j) => (j === i ? e.target.value : x)))}
                  aria-label={`Address ${i + 1}`}
                />
                <button
                  onClick={() => set('addresses', draft.addresses.filter((_, j) => j !== i))}
                  className="shrink-0 border border-stone-dark px-3 text-charcoal-soft hover:border-red-700 hover:text-red-700"
                  aria-label="Remove address"
                >
                  <Trash2 size={14} strokeWidth={1.25} />
                </button>
              </div>
            ))}
            <button
              onClick={() => set('addresses', [...draft.addresses, ''])}
              className="flex items-center gap-2 border border-stone-dark px-4 py-2.5 text-[12px] font-semibold text-charcoal-soft hover:border-gold"
            >
              <Plus size={13} strokeWidth={1.25} /> Add Address
            </button>
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink">Social Links</h2>
          <div className="mt-5 space-y-3">
            {draft.socials.map((s, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr]">
                <input
                  className="input-field"
                  value={s.label}
                  onChange={(e) => set('socials', draft.socials.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  aria-label={`Social network ${i + 1} name`}
                />
                <input
                  className="input-field"
                  value={s.url}
                  onChange={(e) => set('socials', draft.socials.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                  aria-label={`Social network ${i + 1} URL`}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="border-t border-stone pt-6">
          <button onClick={() => void save()} disabled={saving} className="bg-ink px-8 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-emerald-deep disabled:opacity-60">
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </div>
    </AdminShell>
  );
};
