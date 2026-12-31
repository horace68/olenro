import Link from 'next/link';
import type { Metadata } from 'next';

/**
 * Custom 404 page. Tells crawlers `noindex` so soft-404 candidates (URLs that
 * fall through to this page) don't get indexed, while keeping the page itself
 * crawlable so internal links from a bad URL still help discovery.
 */
export const metadata: Metadata = {
  title: '404 — Page not found · Olenro',
  description: 'The page you’re looking for doesn’t exist.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-sm font-medium uppercase tracking-wider text-fd-muted-foreground">
        404
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 text-fd-muted-foreground">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-cyan px-5 py-2.5 text-sm font-semibold text-brand-darker shadow-lg shadow-brand-cyan/20 transition-colors hover:bg-brand-cyan-soft"
      >
        Go to the homepage
      </Link>
    </main>
  );
}
