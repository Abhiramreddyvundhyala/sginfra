export const STAFF_BASE = '/workspace';

export const staffPath = (section?: string) => (section ? `${STAFF_BASE}/${section}` : STAFF_BASE);

export const isPublicAlias = (pathname: string) => {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return path === '/admin' || path.startsWith('/admin/') || path === '/login' || path.startsWith('/login/');
};
