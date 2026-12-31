'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { SharedProps } from 'fumadocs-ui/components/dialog/search';

/**
 * The real search dialog imports Orama, react-markdown, micromark, etc. —
 * ~300 KiB gzipped that nothing on landing/marketing pages needs. Wrapping it
 * in `next/dynamic` with `ssr: false` defers the chunk until the palette is
 * actually opened.
 *
 * Has to live in a `'use client'` module because `next/dynamic({ ssr: false })`
 * is client-only; the parent `providers.tsx` is a shared server component used
 * by all routes.
 */
export const LazySearchDialog = dynamic(
  () => import('@/components/search-dialog'),
  { ssr: false },
) as unknown as ComponentType<SharedProps>;
