import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/landing-page';
import { LangSuggest } from '@/components/lang-suggest';
import { pageMetadata } from '@/lib/seo';

/**
 * English is served at the root (`/`, see `app/page.tsx`), so the locale-prefixed
 * home page is only generated for the non-default locales.
 */
export function generateStaticParams() {
  return [{ lang: 'zh' }, { lang: 'ja' }, { lang: 'de' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, '');
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <>
      <LangSuggest current={lang} />
      <LandingPage lang={lang} />
    </>
  );
}
