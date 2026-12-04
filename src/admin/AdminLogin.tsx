import { useState, type FormEvent } from 'react';
import { Lock, User } from 'lucide-react';
import { login } from './session';
import { Monogram } from '../components/Header';

export const AdminLogin = ({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const result = await login(email, password);
    setBusy(false);
    if (result.status === 'ok') {
      onSuccess();
      return;
    }
    if (result.status === 'error') {
      setError(result.message);
      return;
    }
    if (result.status === 'not-admin') {
      setError('This account is not the site admin.');
      return;
    }
    if (result.status === 'unconfirmed') {
      setError('Confirm this email in Supabase, then sign in again.');
      return;
    }
    if (result.status === 'setup') {
      setError('Run supabase/schema.sql in the Supabase SQL editor, then sign in again.');
      return;
    }
    setError('Incorrect email or password.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <Monogram light />
          <p className="mt-4 font-serif text-2xl tracking-[0.06em] text-ivory">SG INFRA</p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.42em] text-gold">Projects</p>
        </div>
        <form onSubmit={submit} className="mt-10 border border-ink-line bg-ink-soft p-8">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/60" htmlFor="admin-user">
            Email
          </label>
          <div className="relative mt-2">
            <User size={15} strokeWidth={1.25} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ivory/40" />
            <input
              id="admin-user"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field-dark pl-10"
              placeholder="admin@email.com"
              maxLength={120}
              autoComplete="username"
              required
            />
          </div>
          <label className="mt-5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/60" htmlFor="admin-pass">
            Password
          </label>
          <div className="relative mt-2">
            <Lock size={15} strokeWidth={1.25} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ivory/40" />
            <input
              id="admin-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field-dark pl-10"
              placeholder="••••••••"
              maxLength={72}
              autoComplete="current-password"
              required
            />
          </div>
          {error && <p className="mt-4 text-[13px] text-red-400">{error}</p>}
          <button type="submit" className="btn-primary mt-7 w-full" disabled={busy}>
            <span>{busy ? 'Signing In…' : 'Sign In'}</span>
          </button>
        </form>
        <button type="button" onClick={onClose} className="mt-6 block w-full text-center text-[12px] uppercase tracking-[0.16em] text-ivory/40 hover:text-gold">
          Close
        </button>
      </div>
    </div>
  );
};
