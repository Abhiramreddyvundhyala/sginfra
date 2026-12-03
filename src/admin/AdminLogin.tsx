import { useState, type FormEvent } from 'react';
import { Lock, User } from 'lucide-react';
import { login } from './session';
import { formatWait, signInWaitMs } from '../lib/guard';
import { Monogram } from '../components/Header';

export const AdminLogin = ({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = login(username, password);
    if (result === 'ok') {
      onSuccess();
      return;
    }
    if (result === 'locked') {
      setError(`Too many attempts. Try again in ${formatWait(signInWaitMs())}.`);
      return;
    }
    setError('Incorrect username or password.');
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
            Username
          </label>
          <div className="relative mt-2">
            <User size={15} strokeWidth={1.25} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ivory/40" />
            <input
              id="admin-user"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-field-dark pl-10"
              placeholder="Username"
              maxLength={40}
              autoComplete="username"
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
              maxLength={80}
              autoComplete="current-password"
            />
          </div>
          {error && <p className="mt-4 text-[13px] text-red-400">{error}</p>}
          <button type="submit" className="btn-primary mt-7 w-full">
            <span>Sign In</span>
          </button>
        </form>
        <button type="button" onClick={onClose} className="mt-6 block w-full text-center text-[12px] uppercase tracking-[0.16em] text-ivory/40 hover:text-gold">
          Close
        </button>
      </div>
    </div>
  );
};
