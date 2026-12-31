import { defineI18n } from 'fumadocs-core/i18n';

/**
 * Supported site languages.
 * - zh / en / ja have full user-manual docs in the main repo.
 * - de has UI/landing translations but no docs yet, so it falls back to `en`
 *   for documentation pages (see `fallbackLanguage`).
 */
export const i18n = defineI18n({
  languages: ['en', 'zh', 'ja', 'de'],
  defaultLanguage: 'en',
  hideLocale: 'never',
  // Docs are stored as content/docs/{lang}/... (directory-based per locale).
  parser: 'dir',
  fallbackLanguage: 'en',
});

export type Locale = (typeof i18n.languages)[number];

export const localeNames: Record<Locale, string> = {
  en: 'English',
  zh: '简体中文',
  ja: '日本語',
  de: 'Deutsch',
};

/** Locales whose documentation pages exist; others fall back to English. */
export const docLocales: Locale[] = ['en', 'zh', 'ja'];

export function isLocale(value: string): value is Locale {
  return (i18n.languages as string[]).includes(value);
}
