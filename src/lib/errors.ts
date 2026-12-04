const messageOf = (error: unknown): string => {
  if (typeof error === 'object' && error && 'message' in error && typeof error.message === 'string') return error.message;
  if (error instanceof Error) return error.message;
  return '';
};

const codeOf = (error: unknown): string =>
  typeof error === 'object' && error && 'code' in error && typeof error.code === 'string' ? error.code : '';

export const dbMessage = (error: unknown): string => {
  const message = messageOf(error);
  const code = codeOf(error);
  if (/row-level security|permission denied/i.test(message)) {
    return 'You do not have permission. Sign in with the admin account.';
  }
  if (/maximum allowed size|payload too large|entity too large|exceeded the maximum/i.test(message)) {
    return 'The file is larger than the Supabase upload limit. Use a smaller file, or raise the limit under Storage settings.';
  }
  if (code === '23505' || /duplicate key/i.test(message)) {
    return 'A project with this name already exists. Use a different name.';
  }
  if (/not configured/i.test(message)) return message;
  if (message) return message;
  return 'Something went wrong. Please try again.';
};

export const friendlyLoadError = (error: unknown): string => {
  const message = messageOf(error);
  if (/not configured/i.test(message)) return message;
  if (/failed to fetch|networkerror|network request failed|load failed/i.test(message)) {
    return 'Cannot reach Supabase. Check the project URL in .env and your internet connection.';
  }
  return 'Cannot load the website data from Supabase. Confirm the anon key and that supabase/schema.sql has been run in the SQL editor.';
};
