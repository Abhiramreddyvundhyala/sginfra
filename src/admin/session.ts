import { useEffect, useState } from 'react';
import { ADMIN_CREDENTIALS } from '../data/seed';
import { clearSignInFailures, noteSignInFailure, signInWaitMs } from '../lib/guard';

// NOTE: This is a frontend-only demo login gate stored in localStorage.
// It is NOT real security. Replace with a backend authentication flow
// before any production launch.

const KEY = 'sg-infra-admin-session';
const SESSION_EVENT = 'sg-admin-session';
export const STAFF_GATE_EVENT = 'sg-staff-gate';

export const openStaffGate = () => window.dispatchEvent(new Event(STAFF_GATE_EVENT));

const notify = () => window.dispatchEvent(new Event(SESSION_EVENT));

export const getSession = (): boolean => localStorage.getItem(KEY) === 'valid';

export type SignInResult = 'ok' | 'invalid' | 'locked';

export const login = (username: string, password: string): SignInResult => {
  if (signInWaitMs() > 0) return 'locked';
  const user = username.trim().slice(0, 40);
  const pass = password.slice(0, 80);
  if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
    clearSignInFailures();
    localStorage.setItem(KEY, 'valid');
    notify();
    return 'ok';
  }
  noteSignInFailure();
  return signInWaitMs() > 0 ? 'locked' : 'invalid';
};

export const logout = () => {
  localStorage.removeItem(KEY);
  notify();
};

export const useAdminSession = () => {
  const [authed, setAuthed] = useState(getSession);
  useEffect(() => {
    const sync = () => setAuthed(getSession());
    window.addEventListener('storage', sync);
    window.addEventListener(SESSION_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(SESSION_EVENT, sync);
    };
  }, []);
  return { authed, setAuthed };
};
