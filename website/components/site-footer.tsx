import Link from 'next/link';
import { LogoMark } from '@/components/logo';
import { getDict } from '@/lib/content';
import { GITHUB_URL } from '@/lib/github';
import { i18n, localeNames, type Locale } from '@/lib/i18n';
import { homeHref } from '@/lib/locale-href';
import { TrackedAnchor } from '@/components/tracked-link';

export function SiteFooter({ lang }: { lang: string }) {
  const dict = getDict(lang);
  const year = new Date().getFullYear();

  const product = [
    { label: dict.nav.download, href: `/${lang}/download` },
    { label: dict.nav.docs, href: `/${lang}/docs` },
    { label: dict.nav.changelog, href: `/${lang}/changelog` },
  ];

  const resources = [
    { label: 'GitHub', href: GITHUB_URL, external: true },
    { label: 'Issues', href: `${GITHUB_URL}/issues`, external: true },
    { label: 'Releases', href: `${GITHUB_URL}/releases`, external: true },
  ];

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-fd-border bg-fd-card/40">
      <div
        className="pointer-events-none absolute -bottom-32 left-1/2 size-[40rem] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,0.25), rgba(249,115,22,0.18), transparent)' }}
      />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link href={homeHref(lang)} className="inline-flex items-center gap-2">
            <LogoMark className="size-7 text-fd-foreground" />
            <span className="text-lg font-semibold tracking-tight">Olenro</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm text-fd-muted-foreground">
            {dict.footer.tagline}
          </p>
          <p className="mt-3 text-xs text-fd-muted-foreground">
            {dict.footer.officialNote}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">{dict.footer.product}</h3>
          <ul className="mt-3 space-y-2 text-sm text-fd-muted-foreground">
            {product.map((item) => (
              <li key={item.href}>
                <Link className="hover:text-fd-foreground" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">{dict.footer.resources}</h3>
          <ul className="mt-3 space-y-2 text-sm text-fd-muted-foreground">
            {resources.map((item) => {
              // Only the Releases link is part of the download funnel —
              // GitHub/Issues are general repo links, not conversion paths.
              if (item.label === 'Releases') {
                return (
                  <li key={item.href}>
                    <TrackedAnchor
                      eventName="download_fallback_click"
                      eventParams={{ location: 'footer', lang }}
                      className="hover:text-fd-foreground"
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {item.label}
                    </TrackedAnchor>
                  </li>
                );
              }
              return (
                <li key={item.href}>
                  <a
                    className="hover:text-fd-foreground"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-fd-border">
        <nav
          aria-label="Language"
          className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-6 pt-5 text-xs text-fd-muted-foreground"
        >
          {i18n.languages.map((l) => (
            <Link
              key={l}
              href={homeHref(l)}
              hrefLang={l}
              // Don't auto-prefetch every locale home — each prefetched page
              // pulls its own screenshot preloads (200+ KiB per locale), and
              // the language switcher is a low-traffic secondary nav.
              prefetch={false}
              aria-current={l === lang ? 'true' : undefined}
              className={
                l === lang
                  ? 'font-medium text-fd-foreground'
                  : 'hover:text-fd-foreground'
              }
            >
              {localeNames[l as Locale]}
            </Link>
          ))}
        </nav>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 pt-3 pb-5 text-xs text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {dict.footer.rights}
          </span>
          <span>{dict.footer.license}</span>
        </div>
      </div>
    </footer>
  );
}
