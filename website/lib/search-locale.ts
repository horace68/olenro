/**
 * Maps an i18n locale to an Orama-supported tokenizer language.
 *
 * Orama only ships a fixed set of languages (english, german, …) — zh/ja are
 * not among them. Both the static index (server, app/api/search) and the
 * browser-side Orama instances (client, components/search-dialog) MUST use the
 * same mapping, or the client throws LANGUAGE_NOT_SUPPORTED when loading the
 * index and search silently returns nothing.
 */
export const ORAMA_LANGUAGE: Record<string, string> = {
  en: 'english',
  de: 'german',
  // No CJK tokenizer wired yet — fall back to english so the index loads.
  zh: 'english',
  ja: 'english',
};

export function oramaLanguage(locale?: string): string {
  return (locale && ORAMA_LANGUAGE[locale]) || 'english';
}
