'use client';

import { useState } from 'react';
import type { LandingDict } from '@/lib/landing';
import { TOOL_LOGO } from '@/lib/content';
import { Reveal } from '@/components/landing/primitives';
import { LogoImage, ResponsiveImage } from '@/components/responsive-image';

export function ToolTabs({
  dict,
  mainShot,
}: {
  dict: LandingDict['tools'];
  mainShot: string;
}) {
  const [active, setActive] = useState(0);
  const current = dict.items[active];

  return (
    <section className="border-y border-fd-border bg-fd-card/30">
      <div className="mx-auto w-full max-w-6xl px-6 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.heading}</h2>
          <p className="mt-4 text-fd-muted-foreground">{dict.sub}</p>
        </Reveal>

        {/* Tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {dict.items.map((tool, i) => {
            const logo = TOOL_LOGO[tool.name as keyof typeof TOOL_LOGO];
            return (
              <button
                key={tool.name}
                type="button"
                onClick={() => setActive(i)}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  i === active ? 'text-brand-darker' : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {/* Pill is rendered for every tab and faded in for the active
                    one. Cheaper than Framer's layoutId crossfade and visually
                    indistinguishable on a 6-item row. */}
                <span
                  data-tab-pill
                  aria-hidden
                  className={`absolute inset-0 rounded-full bg-brand-cyan ${
                    i === active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <span className="relative z-10 flex items-center gap-1.5">
                  {logo ? (
                    /\.(png|jpe?g)$/i.test(logo.src) ? (
                      <LogoImage
                        src={logo.src}
                        alt=""
                        className={
                          logo.invertInDark && i !== active
                            ? 'size-3.5 dark:brightness-0 dark:invert'
                            : 'size-3.5'
                        }
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logo.src}
                        alt=""
                        width={14}
                        height={14}
                        loading="lazy"
                        decoding="async"
                        className={
                          // Codex & OpenCode are dark-on-light and need a dark
                          // mode invert to read on the near-black background;
                          // the active pill is filled cyan, so the brand
                          // renders natively (the pill already provides the
                          // contrast).
                          logo.invertInDark && i !== active
                            ? 'size-3.5 dark:brightness-0 dark:invert'
                            : 'size-3.5'
                        }
                      />
                    )
                  ) : null}
                  {tool.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-2xl shadow-black/40">
            <ResponsiveImage
              src={mainShot}
              alt={current.name}
              width={2210}
              height={1300}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="block h-auto w-full"
            />
          </div>

          <div className="min-h-[7rem]">
            {/* No AnimatePresence — a single `key`-driven re-render with a
                CSS fade is enough and saves the AnimatePresence subtree from
                the client bundle. */}
            <div key={active} className="reveal-load">
              <span className="inline-flex items-center gap-2 rounded-md border border-brand-cyan/30 bg-brand-cyan/10 px-3 py-1 text-sm font-semibold text-brand-cyan">
                {current.name}
              </span>
              <p className="mt-4 text-lg leading-relaxed text-fd-muted-foreground">
                {current.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
