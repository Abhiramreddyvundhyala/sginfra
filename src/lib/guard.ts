export const clip = (value: string, max: number) =>
  value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

const FAIL_KEY = 'sg-sign-fails';
const LOCK_KEY = 'sg-sign-lock';
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

export const signInWaitMs = () => {
  const until = Number(localStorage.getItem(LOCK_KEY) || 0);
  return until > Date.now() ? until - Date.now() : 0;
};

export const noteSignInFailure = () => {
  const fails = Number(localStorage.getItem(FAIL_KEY) || 0) + 1;
  if (fails >= MAX_FAILS) {
    localStorage.setItem(LOCK_KEY, String(Date.now() + LOCK_MS));
    localStorage.removeItem(FAIL_KEY);
    return;
  }
  localStorage.setItem(FAIL_KEY, String(fails));
};

export const clearSignInFailures = () => {
  localStorage.removeItem(FAIL_KEY);
  localStorage.removeItem(LOCK_KEY);
};

export const formatWait = (ms: number) => {
  const minutes = Math.ceil(ms / 60000);
  return minutes <= 1 ? '1 minute' : `${minutes} minutes`;
};
