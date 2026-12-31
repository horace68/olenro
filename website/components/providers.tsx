import type { ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { i18n, localeNames, type Locale } from '@/lib/i18n';
import { fumadocsTranslations } from '@/lib/fumadocs-i18n';
import { LangSetter } from '@/components/lang-setter';
import { LazySearchDialog } from '@/components/lazy-search-dialog';

const locales = i18n.languages.map((locale) => ({
  locale,
  name: localeNames[locale as Locale],
}));

/**
 * Shared client providers (theme, search, i18n) for every page tree — used by
 * the locale-prefixed routes under `app/[lang]` and by the English root (`/`).
 *
 * `enableSearch` lets marketing pages opt out of wiring the search dialog at
 * all. When false, the Fumadocs nav still ships a search button but it just
 * focuses an inert input — and we save ~300 KiB of Orama + react-markdown +
 * remark/hast deps that the dialog (and its `useDocsSearch` hook) drag in
 * from `fumadocs-core/search/client`. Docs routes pass `enableSearch` so the
 * palette works there.
 */
export function SiteProviders({
  lang,
  children,
  enableSearch = false,
}: {
  lang: string;
  children: ReactNode;
  enableSearch?: boolean;
}) {
  return (
    <RootProvider
      i18n={{
        locale: lang,
        locales,
        translations: fumadocsTranslations[lang],
      }}
      theme={{ defaultTheme: 'dark', enableSystem: true }}
      search={enableSearch ? { SearchDialog: LazySearchDialog } : { enabled: false }}
    >
      <LangSetter lang={lang} />
      {children}
    </RootProvider>
  );
}
