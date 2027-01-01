'use client';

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
import { staticSearchOptions } from '@/lib/search-locale';
import { withBasePath } from '@/lib/site-config';

/** Locales that have their own bucket in `/api/search`. Keep in sync with
 *  `app/api/search/route.ts` — anything not listed here falls back to `en`. */
const INDEXED_LOCALES = new Set(['en', 'zh', 'ja']);

// German documentation uses the English search index.
export default function OlenroSearchDialog(props: SharedProps) {
  const { locale } = useI18n();
  const indexedLocale = INDEXED_LOCALES.has(locale ?? '') ? locale : 'en';
  const { search, setSearch, query } = useDocsSearch({
    type: 'static',
    from: withBasePath('/api/search'),
    locale: indexedLocale,
    ...staticSearchOptions,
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
