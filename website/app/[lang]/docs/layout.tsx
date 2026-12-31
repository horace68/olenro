import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { source } from '@/lib/source';
import { baseOptions } from '@/lib/layout.shared';
import { SiteProviders } from '@/components/providers';

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  return (
    <SiteProviders lang={lang} enableSearch>
      <DocsLayout {...baseOptions(lang)} tree={source.pageTree[lang]}>
        {children}
      </DocsLayout>
    </SiteProviders>
  );
}
