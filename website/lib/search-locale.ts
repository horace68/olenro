import { create } from '@orama/orama';
import { tokenizer } from '@orama/orama/components';

// Use the same tokenizer when building the index and querying it in the browser.
// Orama's default English splitter discards Chinese and Japanese characters.
export function searchTokenizer(locale?: string) {
  const base = tokenizer.createTokenizer();
  if (locale !== 'zh' && locale !== 'ja') return base;

  const words = new Intl.Segmenter(locale, { granularity: 'word' });
  const english = base.tokenize.bind(base);
  base.tokenize = (raw, language, prop, withCache) => {
    const tokens = new Set(english(raw, language, prop, withCache));
    if (typeof raw === 'string') {
      for (const { segment, isWordLike } of words.segment(raw)) {
        if (
          isWordLike &&
          /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(
            segment,
          )
        ) {
          tokens.add(segment);
        }
      }
    }
    return [...tokens];
  };
  return base;
}

function initSearchDB(locale?: string) {
  return create({
    schema: { _: 'string' },
    components: { tokenizer: searchTokenizer(locale) },
  });
}

// Limit repeated snippets so common terms don't crowd out other matching pages.
export const staticSearchOptions = {
  initOrama: initSearchDB,
  search: {
    groupBy: { properties: ['page_id'], maxResult: 2 },
    threshold: 0,
  },
};
