import Link from 'next/link';
import type { Dict } from '@/lib/content';
import { SUPPORTED_APPS, TOOL_LOGO } from '@/lib/content';
import { GITHUB_URL } from '@/lib/github';
import { IconArrowRight, IconDownload, IconGithub } from '@/components/icons';
import { LogoImage, ResponsiveImage } from '@/components/responsive-image';
import { TrackedLink } from '@/components/tracked-link';

/**
 * Above-the-fold hero. Entrance animation is CSS-driven (`.reveal-load`) rather
 * than JS, so the content is server-rendered visible — good for LCP and for
 * no-JS / crawler rendering — and still fades up on load, honoring
 * `prefers-reduced-motion`.
 */
export function Hero({
  dict,
  lang,
  mainShot,
  addShot,
}: {
  dict: Dict;
  lang: string;
  mainShot: string;
  addShot: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-fd-border">
      {/* Dual-tone light beams: warm orange (left), cool cyan (right). */}
      <div
        className="animate-beam pointer-events-none absolute -left-32 -top-40 size-[42rem] rounded-full opacity-50 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, rgba(249,115,22,0.55), transparent)' }}
      />
      <div
        className="animate-beam pointer-events-none absolute -right-32 -top-32 size-[42rem] rounded-full opacity-50 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,0.5), transparent)', animationDelay: '1.5s' }}
      />
      <div className="bg-grid bg-grid-fade pointer-events-none absolute inset-0 opacity-70" />

      {/* Tighter mobile top padding (`pt-14`) keeps the hero screenshot
          inside the initial mobile viewport — Lighthouse needs to see it as
          a paint candidate or LCP falls back to a much later element. */}
      <div className="relative mx-auto w-full max-w-5xl px-6 pt-14 pb-10 text-center sm:pt-24 sm:pb-16 lg:pt-32">
        <span
          className="reveal-load inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card/70 px-3 py-1 text-xs font-medium text-fd-muted-foreground backdrop-blur"
        >
          <span className="size-1.5 rounded-full bg-brand-orange" />
          {dict.hero.badge}
        </span>

        <h1
          className="reveal-load mx-auto mt-6 max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-6xl"
          style={{ animationDelay: '0.08s' }}
        >
          {dict.hero.title}{' '}
          <span className="text-gradient-brand shimmer-text">{dict.hero.titleAccent}</span>
        </h1>

        <p
          className="reveal-load mx-auto mt-6 max-w-2xl text-pretty text-lg text-fd-muted-foreground"
          style={{ animationDelay: '0.16s' }}
        >
          {dict.hero.subtitle}
        </p>

        <div
          className="reveal-load mt-8 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: '0.24s' }}
        >
          <TrackedLink
            href={`/${lang}/download`}
            eventName="download_click"
            eventParams={{ location: 'hero', lang }}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-cyan px-5 py-2.5 text-sm font-semibold text-brand-darker shadow-lg shadow-brand-cyan/20 transition-colors hover:bg-brand-cyan-soft"
          >
            <IconDownload className="size-4" />
            {dict.hero.ctaDownload}
          </TrackedLink>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-card/70 px-5 py-2.5 text-sm font-semibold backdrop-blur transition-colors hover:bg-fd-accent"
          >
            <IconGithub className="size-4" />
            {dict.hero.ctaGithub}
          </a>
          <Link
            href={`/${lang}/docs`}
            className="inline-flex items-center gap-1 px-2 py-2.5 text-sm font-semibold text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            {dict.hero.ctaDocs}
            <IconArrowRight className="size-4" />
          </Link>
        </div>

        <div
          className="reveal-load mt-8 flex flex-wrap items-center justify-center gap-2"
          style={{ animationDelay: '0.32s' }}
        >
          {SUPPORTED_APPS.map((app) => {
            const logo = TOOL_LOGO[app];
            const isRaster = /\.(png|jpe?g)$/i.test(logo.src);
            return (
              <span
                key={app}
                className="inline-flex items-center gap-1.5 rounded-md border border-fd-border bg-fd-card/50 px-2.5 py-1 text-xs text-fd-muted-foreground"
              >
                {isRaster ? (
                  <LogoImage
                    src={logo.src}
                    alt=""
                    className={
                      logo.invertInDark
                        ? 'size-3 dark:brightness-0 dark:invert'
                        : 'size-3'
                    }
                  />
                ) : (
                  // SVGs already inline as a single tiny request; skip <picture>.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logo.src}
                    alt=""
                    width={12}
                    height={12}
                    loading="lazy"
                    decoding="async"
                    className={
                      logo.invertInDark
                        ? 'size-3 dark:brightness-0 dark:invert'
                        : 'size-3'
                    }
                  />
                )}
                {app}
              </span>
            );
          })}
        </div>
      </div>

      {/* Floating, stacked app window mockups. */}
      <div className="relative mx-auto -mb-24 w-full max-w-4xl px-6">
        <div className="reveal-load relative" style={{ animationDelay: '0.4s' }}>
          <div
            className="pointer-events-none absolute inset-x-10 -top-6 bottom-10 rounded-3xl opacity-60 blur-3xl"
            style={{ background: 'linear-gradient(120deg, rgba(249,115,22,0.25), rgba(34,211,238,0.25))' }}
          />
          {/* Back window: decorative, hidden on small screens. Don't preload
              it on mobile — it'd waste bandwidth before the LCP image. */}
          <div className="animate-float absolute left-1/2 top-8 hidden w-[78%] -translate-x-1/2 sm:block" style={{ animationDelay: '0.8s' }}>
            <WindowFrame src={addShot} alt="Add provider" width={1980} height={1290} dim />
          </div>
          {/* Front window — LCP candidate. */}
          <div className="animate-float relative mx-auto w-full">
            <WindowFrame src={mainShot} alt="Olenro main interface" width={2210} height={1300} priority />
          </div>
        </div>
      </div>
    </section>
  );
}

function WindowFrame({
  src,
  alt,
  width,
  height,
  dim,
  priority,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  dim?: boolean;
  priority?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-2xl shadow-black/50 ${
        dim ? 'opacity-70' : ''
      }`}
    >
      <ResponsiveImage
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 1024px) 960px, 100vw"
        priority={priority}
        className="block h-auto w-full"
      />
    </div>
  );
}
