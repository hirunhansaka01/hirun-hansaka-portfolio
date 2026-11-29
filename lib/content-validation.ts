/** Only web URLs (or same-site absolute paths) are accepted in rendered links. */
export function webUrl(value: unknown, label: string, allowPath = true): string | null {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return null;
  if (allowPath && raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')) return raw;
  try { const u = new URL(raw); if (u.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && u.protocol === 'http:')) return u.href; } catch {}
  throw new Error(`${label} must be an HTTPS URL.`);
}
