'use client';

import { create } from '@orama/orama';
import { useDocsSearch } from 'fumadocs-core/search/client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { oramaLanguage } from '@/lib/search-locale';
import { withBasePath } from '@/lib/site-config';

/** Locales that have their own bucket in `/api/search`. Keep in sync with
 *  `app/api/search/route.ts` — anything not listed here falls back to `en`. */
const INDEXED_LOCALES = new Set(['en', 'zh', 'ja']);

/**
 * Static search dialog with a locale-aware `initOrama`.
 *
 * The default Fumadocs static client rebuilds each per-locale Orama DB with
 * `create({ language: locale })`. Orama rejects `zh`/`ja`, so the whole search
 * fails silently. Here we map the locale to a supported tokenizer (matching the
 * server index in app/api/search), so the index loads and search works.
 *
 * Locales not in `INDEXED_LOCALES` (currently just `de`, which uses English
 * docs content) search the English bucket so users still get hits.
 */
export default function OlenroSearchDialog(props: SharedProps) {
  const { locale } = useI18n();
  const indexedLocale = INDEXED_LOCALES.has(locale ?? '') ? locale : 'en';
  const { search, setSearch, query } = useDocsSearch({
    type: 'static',
    from: withBasePath('/api/search'),
    locale: indexedLocale,
    initOrama: (loc) =>
      create({ schema: { _: 'string' }, language: oramaLanguage(loc) }),
  });

  return (
    <SearchDialog
      search={search}
      onSearchChange={setSearch}
      isLoading={query.isLoading}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={query.data !== 'empty' ? query.data : null} />
      </SearchDialogContent>
      <SearchDialogFooter />
    </SearchDialog>
  );
}
