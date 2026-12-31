import type { Metadata } from 'next';
import { getDict } from '@/lib/content';
import { i18n } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { getReleaseForBuild } from '@/lib/github';
import { DownloadClient } from '@/components/download-client';

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, 'download');
}

export default async function DownloadPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDict(lang);
  const release = await getReleaseForBuild();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {dict.download.title}
        </h1>
        <p className="mt-3 text-fd-muted-foreground">{dict.download.subtitle}</p>
      </div>
      <DownloadClient dict={dict} release={release} lang={lang} />
    </main>
  );
}
