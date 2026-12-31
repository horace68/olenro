import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/page';
import { Callout } from 'fumadocs-ui/components/callout';
import { source } from '@/lib/source';
import { getMDXComponents } from '@/mdx-components';
import { getDict } from '@/lib/content';
import { docLocales, type Locale } from '@/lib/i18n';
import { BreadcrumbSchema } from '@/components/json-ld';
import { SITE_URL as BASE } from '@/lib/site-config';

interface PageParams {
  lang: string;
  slug?: string[];
}

export default async function Page({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const MDX = page.data.body;
  const dict = getDict(lang);

  // Build breadcrumb chain: site → docs → ...intermediate folders → current.
  const crumbs: { name: string; url: string }[] = [
    { name: 'Olenro', url: BASE },
    { name: 'Docs', url: `${BASE}/${lang}/docs` },
  ];
  if (slug && slug.length > 0) {
    let acc = `${BASE}/${lang}/docs`;
    for (let i = 0; i < slug.length; i++) {
      acc += `/${slug[i]}`;
      const isLast = i === slug.length - 1;
      crumbs.push({
        name: isLast ? page.data.title : slug[i].replace(/-/g, ' '),
        url: acc,
      });
    }
  }

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <BreadcrumbSchema crumbs={crumbs} />
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.data.description ? (
        <DocsDescription>{page.data.description}</DocsDescription>
      ) : null}
      {lang === 'de' ? (
        <Callout type="info" className="not-prose">
          {dict.docs.fallbackNotice}
        </Callout>
      ) : null}
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const slugPath = (slug ?? []).join('/');
  const suffix = slugPath ? `/${slugPath}` : '';

  // German docs reuse the English content (see `fallbackLanguage` in
  // `lib/i18n.ts`). Pointing canonical at the English URL keeps Google from
  // treating /de/docs/* as a duplicate of /en/docs/*. For docs we therefore
  // only emit hreflang for locales that have real translations.
  const isFallback = !docLocales.includes(lang as Locale);
  const canonical = isFallback
    ? `${BASE}/en/docs${suffix}`
    : `${BASE}/${lang}/docs${suffix}`;

  const languages: Record<string, string> = {};
  for (const l of docLocales) languages[l] = `${BASE}/${l}/docs${suffix}`;
  languages['x-default'] = `${BASE}/en/docs${suffix}`;

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical, languages },
    openGraph: {
      type: 'article',
      siteName: 'Olenro',
      title: `${page.data.title} · Olenro`,
      description: page.data.description,
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${page.data.title} · Olenro`,
      description: page.data.description,
    },
  };
}
