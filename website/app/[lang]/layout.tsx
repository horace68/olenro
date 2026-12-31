import type { ReactNode } from 'react';
import { i18n } from '@/lib/i18n';

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

/**
 * The locale segment doesn't wrap children in `SiteProviders` anymore: the
 * marketing route group `(home)` and the docs route group decide on their own
 * whether to enable the search dialog. That avoids dragging Orama + remark/
 * react-markdown into landing-page chunks for a button that, on marketing,
 * never opens anything useful.
 */
export default function LangLayout({ children }: { children: ReactNode }) {
  return children;
}
