'use client';

import Link from 'next/link';
import type { AnchorHTMLAttributes, ComponentProps, ReactNode } from 'react';
import { trackEvent, type AnalyticsParams } from '@/lib/analytics';

/**
 * `next/link` wrapper that fires a GA4 event on click, then navigates normally.
 * Use this whenever an internal link should also count toward a funnel
 * (download CTA, etc.). The `eventName` + `eventParams` are required so we
 * never ship a link that *looks* tracked but silently fires no event.
 *
 * For external links (`target="_blank"`, GitHub, etc.) use `<TrackedAnchor>`.
 */
export function TrackedLink({
  eventName,
  eventParams,
  children,
  ...linkProps
}: {
  eventName: string;
  eventParams?: AnalyticsParams;
  children: ReactNode;
} & Omit<ComponentProps<typeof Link>, 'onClick' | 'children'>) {
  return (
    <Link
      {...linkProps}
      onClick={() => trackEvent(eventName, eventParams)}
    >
      {children}
    </Link>
  );
}

/** Plain `<a>` wrapper for external links that should also fire a GA4 event. */
export function TrackedAnchor({
  eventName,
  eventParams,
  children,
  ...anchorProps
}: {
  eventName: string;
  eventParams?: AnalyticsParams;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'onClick' | 'children'>) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <a
      {...anchorProps}
      onClick={() => trackEvent(eventName, eventParams)}
    >
      {children}
    </a>
  );
}
