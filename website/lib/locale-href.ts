/**
 * URL helpers for the locale routing scheme. English is the default language
 * and is served at the root (`/`) with no `/en` prefix; every other locale and
 * all sub-pages keep their `/{lang}` prefix.
 *
 * Kept dependency-free so it can be imported into client components without
 * pulling in the content dictionaries.
 */

export type PagePath = '' | 'download' | 'changelog';

export function href(lang: string, path: PagePath): string {
  if (path === '') return lang === 'en' ? '/' : `/${lang}`;
  return `/${lang}/${path}`;
}

/** Prefix-aware home URL for a locale. */
export function homeHref(lang: string): string {
  return href(lang, '');
}
