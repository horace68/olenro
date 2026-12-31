import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { i18n, docLocales, type Locale } from '@/lib/i18n';
import { SITE_URL as BASE } from '@/lib/site-config';

export const dynamic = 'force-static';

/** English is served at the root; other locales keep their prefix. */
function href(lang: string, page: string): string {
  if (page === '' && lang === 'en') return `${BASE}/`;
  return `${BASE}/${lang}${page}/`;
}

/** Best-effort mtime for a path under `content/`, falling back to build time. */
const BUILD_TIME = new Date();
function mtimeOf(rel: string): Date {
  try {
    const full = path.join(/* turbopackIgnore: true */ process.cwd(), rel);
    return fs.statSync(full).mtime;
  } catch {
    return BUILD_TIME;
  }
}

/** Resolve the doc source file for a given page URL (e.g. /en/docs/foo). */
function docMtime(pageUrl: string): Date {
  // pageUrl looks like `/en/docs/getting-started/installation` — strip the
  // leading lang prefix to compose `content/docs/{lang}/{slug}.md`.
  const m = pageUrl.match(/^\/([a-z]{2})\/docs(?:\/(.*))?$/);
  if (!m) return BUILD_TIME;
  const [, lang, slug = ''] = m;
  const candidates = [
    `content/docs/${lang}/${slug || 'index'}.md`,
    `content/docs/${lang}/${slug}/index.md`,
  ];
  for (const c of candidates) {
    const full = path.join(/* turbopackIgnore: true */ process.cwd(), c);
    if (fs.existsSync(full)) return fs.statSync(full).mtime;
  }
  return BUILD_TIME;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  // Marketing pages: one entry per locale, cross-linked via hreflang alternates.
  for (const page of ['', '/download', '/changelog'] as const) {
    const languages: Record<string, string> = {};
    for (const lang of i18n.languages) languages[lang] = href(lang, page);

    // Per-page lastmod source.
    let lastModified = BUILD_TIME;
    if (page === '/changelog') lastModified = mtimeOf('content/CHANGELOG.md');

    for (const lang of i18n.languages) {
      entries.push({
        url: href(lang, page),
        lastModified,
        changeFrequency: 'weekly',
        priority: page === '' ? 1 : 0.7,
        alternates: { languages },
      });
    }
  }

  // Docs pages — skip locales that fall back to English (the German tree
  // canonicalizes to /en/docs/*, so emitting it in the sitemap would invite
  // Google to flag it as duplicate content).
  for (const lang of docLocales as Locale[]) {
    for (const page of source.getPages(lang)) {
      entries.push({
        url: `${BASE}${page.url.replace(/\/$/, '')}/`,
        lastModified: docMtime(page.url),
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }
  }

  return entries;
}
