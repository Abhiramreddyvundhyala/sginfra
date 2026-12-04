import { useEffect, useState } from 'react';
import { ensureAdminAccess } from '../lib/db';
import { supabase } from '../lib/supabase';

export const SESSION_EVENT = 'sg-admin-session';
export const STAFF_GATE_EVENT = 'sg-staff-gate';

export const openStaffGate = () => window.dispatchEvent(new Event(STAFF_GATE_EVENT));

let authed = false;
let ready = false;
let finishReady = () => {};

export const authReady: Promise<void> = new Promise((resolve) => {
  finishReady = resolve;
});

const markReady = () => {
  if (ready) return false;
  ready = true;
  finishReady();
  return true;
};

const notify = () => window.dispatchEvent(new Event(SESSION_EVENT));

export const getSession = () => authed;

export type SignInResult =
  | { status: 'ok' }
  | { status: 'invalid' }
  | { status: 'not-admin' }
  | { status: 'unconfirmed' }
  | { status: 'setup' }
  | { status: 'error'; message: string };

export const login = async (email: string, password: string): Promise<SignInResult> => {
  if (!supabase) {
    return { status: 'error', message: 'Supabase is not configured. Add the project URL and anon key to .env, then restart the dev server.' };
  }
  const userEmail = email.trim().toLowerCase().slice(0, 120);
  const pass = password.slice(0, 72);
  if (!userEmail.includes('@') || !pass) return { status: 'invalid' };

  const { data, error } = await supabase.auth.signInWithPassword({ email: userEmail, password: pass });
  if (error || !data.user) {
    const text = error?.message.toLowerCase() ?? '';
    if (text.includes('email not confirmed')) return { status: 'unconfirmed' };
    if (text.includes('invalid login') || text.includes('invalid credentials')) return { status: 'invalid' };
    return { status: 'error', message: error?.message || 'Sign in failed.' };
  }

  try {
    const access = await ensureAdminAccess(data.user.id);
    if (access !== 'ok') {
      await supabase.auth.signOut();
      authed = false;
      notify();
      return { status: access };
    }
  } catch (accessError) {
    await supabase.auth.signOut();
    authed = false;
    notify();
    const message = accessError instanceof Error ? accessError.message : 'Could not verify the admin account.';
    return { status: 'error', message };
  }

  authed = true;
  notify();
  return { status: 'ok' };
};

export const logout = async () => {
  if (supabase) await supabase.auth.signOut();
  authed = false;
  notify();
};

export const useAdminSession = () => {
  const [signedIn, setSignedIn] = useState(getSession);
  useEffect(() => {
    const sync = () => setSignedIn(getSession());
    window.addEventListener(SESSION_EVENT, sync);
    return () => window.removeEventListener(SESSION_EVENT, sync);
  }, []);
  return { authed: signedIn };
};

const client = supabase;
if (!client) {
  markReady();
} else {
  client.auth.onAuthStateChange((event) => {
    if (event !== 'SIGNED_OUT') return;
    authed = false;
    notify();
  });
  const timer = window.setTimeout(() => {
    markReady();
  }, 4000);
  void client.auth.getSession().then(async ({ data }) => {
    window.clearTimeout(timer);
    const userId = data.session?.user.id;
    if (!userId) {
      authed = false;
    } else {
      try {
        const access = await ensureAdminAccess(userId);
        authed = access === 'ok';
        if (!authed) await client.auth.signOut();
      } catch {
        authed = false;
      }
    }
    const first = markReady();
    if (!first) notify();
  });
}
