import type { Metadata } from 'next';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { SiteProviders } from '@/components/providers';
import { SiteFooter } from '@/components/site-footer';
import { LandingPage } from '@/components/landing/landing-page';
import { LangSuggest } from '@/components/lang-suggest';
import { pageMetadata } from '@/lib/seo';

/** English is the default language and is served at the root, with no /en prefix. */
export const metadata: Metadata = pageMetadata('en', '');

export default function RootHome() {
  return (
    <SiteProviders lang="en">
      <HomeLayout {...baseOptions('en')}>
        <LangSuggest current="en" />
        <LandingPage lang="en" />
        <SiteFooter lang="en" />
      </HomeLayout>
    </SiteProviders>
  );
}
