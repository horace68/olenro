import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';
import { docLocales } from '@/lib/i18n';
import { searchTokenizer } from '@/lib/search-locale';

// Static search index for the exported site. The client (a custom SearchDialog)
// fetches this at /api/search and rebuilds Orama in the browser using the SAME
// tokenizer (see lib/search-locale.ts).
//
// `de` is intentionally omitted from BOTH the page list and the i18n config:
// German docs fall back to English content (see `fallbackLanguage` in
// `lib/i18n.ts`) and the German pages canonical to /en/docs/*. Indexing them
// would just inflate the payload with duplicate English text. The client falls
// back to the English bucket for locales not in the index (see
// `components/search-dialog.tsx`).
//
// `localeMap` alone is not enough — internally Fumadocs iterates
// `i18n.languages` to build per-locale buckets — so we feed it a filtered
// loader proxy with `de` removed from both surfaces.

export const dynamic = 'force-static';
export const revalidate = false;

const INDEXED = new Set<string>(docLocales);

// Same shape Fumadocs expects; only filters `de` out of the two surfaces it
// actually reads in `createFromSource` / `createI18nSearchAPI`.
const filteredSource = new Proxy(source, {
  get(target, prop, receiver) {
    if (prop === '_i18n') {
      const inner = (target as unknown as { _i18n?: unknown })._i18n as
        | { languages: string[]; defaultLanguage: string }
        | undefined;
      if (!inner) return inner;
      return { ...inner, languages: inner.languages.filter((l) => INDEXED.has(l)) };
    }
    if (prop === 'getPages') {
      return (...args: Parameters<typeof target.getPages>) => {
        const pages = target.getPages(...args);
        return args.length === 0
          ? pages.filter((p) => INDEXED.has(p.locale ?? 'en'))
          : pages;
      };
    }
    return Reflect.get(target, prop, receiver);
  },
});

export const { staticGET: GET } = createFromSource(filteredSource, {
  localeMap: {
    en: { tokenizer: searchTokenizer('en') },
    zh: { tokenizer: searchTokenizer('zh') },
    ja: { tokenizer: searchTokenizer('ja') },
  },
});
