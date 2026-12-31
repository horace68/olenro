/**
 * Shared site URL & base-path configuration for static export.
 *
 * - Default (Cloudflare Pages / custom domain `olenro.com`):
 *     BASE_PATH = ""
 *     SITE_URL  = "https://olenro.com"
 * - GitHub Pages project subpath (`https://horace68.github.io/olenro`):
 *     NEXT_PUBLIC_BASE_PATH = "/olenro"
 *     NEXT_PUBLIC_SITE_URL  = "https://horace68.github.io/olenro"
 */

export function normalizeBasePath(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

export const BASE_PATH = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://olenro.com'
).replace(/\/+$/, '');

/** Prefix a root-relative asset or API path with `BASE_PATH` (idempotent). */
export function withBasePath(p: string): string {
  if (!p || !p.startsWith('/') || !BASE_PATH) return p;
  if (p === BASE_PATH || p.startsWith(`${BASE_PATH}/`)) return p;
  return `${BASE_PATH}${p}`;
}
