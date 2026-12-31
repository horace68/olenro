import type { BaseLayoutProps, LinkItemType } from 'fumadocs-ui/layouts/shared';
import { Logo } from '@/components/logo';
import { GITHUB_URL } from '@/lib/github';
import { getDict } from '@/lib/content';
import { homeHref } from '@/lib/locale-href';

/**
 * Shared layout options for both the home and docs layouts.
 * `locale` keeps all nav links inside the current language subtree.
 */
export function baseOptions(locale: string): BaseLayoutProps {
  const dict = getDict(locale);

  const links: LinkItemType[] = [
    { text: dict.nav.docs, url: `/${locale}/docs`, active: 'nested-url' },
    { text: dict.nav.download, url: `/${locale}/download` },
    { text: dict.nav.changelog, url: `/${locale}/changelog` },
  ];

  return {
    nav: {
      title: <Logo />,
      // English lives at the root; other locales keep their prefix.
      url: homeHref(locale),
    },
    links,
    githubUrl: GITHUB_URL,
  };
}
