'use client';

import { useState } from 'react';
import type { LandingDict } from '@/lib/landing';
import { Reveal } from '@/components/landing/primitives';
import { IconChevron } from '@/components/icons';

export function Faq({ dict }: { dict: LandingDict['faq'] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.heading}</h2>
          <p className="mt-4 text-fd-muted-foreground">{dict.sub}</p>
        </Reveal>

        <Reveal delay={0.05} className="divide-y divide-fd-border rounded-xl border border-fd-border bg-fd-card">
          {dict.items.map((item, i) => {
            const isOpen = open === i;
            const panelId = `faq-panel-${i}`;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-medium">{item.q}</span>
                  <IconChevron
                    className={`size-4 shrink-0 text-fd-muted-foreground transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {/* Pure-CSS collapsible — see [data-collapsible] in global.css.
                    Avoids AnimatePresence (~40 KiB Motion code) while keeping
                    the smooth height transition. The inner wrapper carries
                    the overflow-hidden so the row's border stays crisp. */}
                <div
                  id={panelId}
                  data-collapsible={isOpen ? 'open' : 'closed'}
                  aria-hidden={!isOpen}
                >
                  <div>
                    <p className="px-5 pb-5 text-sm leading-relaxed text-fd-muted-foreground">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
