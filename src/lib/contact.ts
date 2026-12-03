const tidy = (value: string) => value.trim().replace(/\s+/g, ' ');

export const validName = (value: string) => {
  const name = tidy(value);
  return /^(?=.{2,80}$)[\p{L}][\p{L} .'-]*[\p{L}]$/u.test(name);
};

export const validEmail = (value: string) => {
  const email = value.trim();
  if (!email || email.length > 120 || /\s/.test(email)) return false;
  const match = /^([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})$/.exec(email);
  if (!match) return false;
  const local = match[1];
  const domain = match[2];
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (domain.includes('..')) return false;
  return true;
};

export const indianMobile = (value: string) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  if (/^(\d)\1{9}$/.test(digits)) return null;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
};

export const internationalPhone = (value: string) => {
  const compact = value.trim().replace(/[\s()-]/g, '');
  if (!/^\+?[1-9]\d{7,14}$/.test(compact)) return null;
  const digits = compact.replace(/\D/g, '');
  if (/^(\d)\1+$/.test(digits)) return null;
  return compact.startsWith('+') ? compact : `+${digits}`;
};
