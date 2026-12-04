import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2, Home as HomeIcon, Inbox, LogOut, RefreshCw, Settings as SettingsIcon,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { logout } from './session';
import { staffPath } from './paths';
import { Modal, useToast } from '../components/overlays';
import { dbMessage } from '../lib/errors';

const NAV = [
  { to: staffPath(), label: 'Dashboard', icon: HomeIcon, end: true },
  { to: staffPath('properties'), label: 'Properties', icon: Building2, end: false },
  { to: staffPath('enquiries'), label: 'Enquiries', icon: Inbox, end: false },
  { to: staffPath('settings'), label: 'Settings', icon: SettingsIcon, end: false },
];

export const AdminShell = ({ children, title }: { children: React.ReactNode; title: string }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const resetDemoData = useStore((s) => s.resetDemoData);
  const error = useStore((s) => s.error);
  const ready = useStore((s) => s.ready);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const signOut = () => {
    void logout().then(() => navigate('/'));
  };

  return (
    <div className="flex min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-ink-line bg-ink lg:flex">
        <div className="border-b border-ink-line px-6 py-6">
          <p className="font-serif text-xl tracking-[0.06em] text-ivory">SG INFRA</p>
          <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.4em] text-gold">Admin Panel</p>
        </div>
        <nav className="flex-1 px-3 py-6" aria-label="Admin">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `mb-1 flex items-center gap-3 px-4 py-3 text-[13px] font-semibold transition-colors duration-300 ${
                  isActive ? 'bg-gold/15 text-gold-bright' : 'text-ivory/60 hover:bg-ink-soft hover:text-ivory'
                }`
              }
            >
              <n.icon size={16} strokeWidth={1.25} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-ink-line px-3 py-4">
          <Link to="/" className="flex items-center gap-3 px-4 py-2.5 text-[12px] text-ivory/50 hover:text-gold">
            <HomeIcon size={14} strokeWidth={1.25} /> View Website
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-[12px] text-ivory/50 hover:text-gold"
          >
            <LogOut size={14} strokeWidth={1.25} /> Log Out
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen w-full flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-stone-dark bg-ivory/95 px-4 py-4 backdrop-blur sm:px-5 lg:px-8">
          <h1 className="font-serif text-xl text-ink sm:text-2xl">{title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 border border-stone-dark px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal-soft hover:border-red-700 hover:text-red-700"
            >
              <RefreshCw size={13} strokeWidth={1.25} /> <span className="hidden sm:inline">Sample Catalog</span>
            </button>
            <button
              onClick={signOut}
              className="flex items-center gap-2 bg-ink px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ivory hover:bg-emerald-deep"
            >
              <LogOut size={13} strokeWidth={1.25} /> <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </header>
        {ready && error && (
          <p className="border-b border-gold/40 bg-ink px-4 py-3 text-center text-[13px] leading-relaxed text-gold-bright">{error}</p>
        )}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-5 sm:py-8 lg:px-8">{children}</main>
        <nav className="flex gap-1 overflow-x-auto border-t border-stone-dark bg-ivory px-2 py-2 lg:hidden" aria-label="Admin mobile">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `whitespace-nowrap px-4 py-2.5 text-[12px] font-semibold ${isActive ? 'bg-ink text-gold-bright' : 'text-charcoal-soft'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Load the sample catalog?"
        footer={
          <>
            <button onClick={() => setConfirmReset(false)} className="border border-stone-dark px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-ink hover:text-ink">
              Cancel
            </button>
            <button
              onClick={() => {
                if (resetting) return;
                setResetting(true);
                void (async () => {
                  try {
                    await resetDemoData();
                    setConfirmReset(false);
                    toast('Sample catalog saved to Supabase.');
                  } catch (resetError) {
                    toast(dbMessage(resetError));
                  } finally {
                    setResetting(false);
                  }
                })();
              }}
              className="bg-red-700 px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-red-800"
            >
              {resetting ? 'Saving…' : 'Replace Database'}
            </button>
          </>
        }
      >
        <p className="text-[14px] leading-[1.8] text-charcoal-soft">
          This writes the sample properties, enquiries, and settings into Supabase and deletes the properties and
          enquiries stored there now. This cannot be undone.
        </p>
      </Modal>
    </div>
  );
};
