import type { ReactNode } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { SiteFooter } from '@/components/site-footer';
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
    <SiteProviders lang={lang}>
      <HomeLayout {...baseOptions(lang)}>
        {children}
        <SiteFooter lang={lang} />
      </HomeLayout>
    </SiteProviders>
  );
}
