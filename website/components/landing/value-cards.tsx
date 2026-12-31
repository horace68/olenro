'use client';

import type { LandingDict } from '@/lib/landing';
import { Reveal, Stagger, StaggerItem } from '@/components/landing/primitives';
import { IconGlobe, IconLock, IconShield, IconCheck } from '@/components/icons';

const ICONS = [IconShield, IconLock, IconGlobe, IconCheck];

export function ValueCards({ dict }: { dict: LandingDict['valueCards'] }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.heading}</h2>
        <p className="mt-4 text-fd-muted-foreground">{dict.sub}</p>
      </Reveal>

      <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {dict.items.map((item, i) => {
          const Icon = ICONS[i] ?? IconShield;
          return (
            <StaggerItem key={item.title} index={i}>
              <div className="h-full rounded-xl border border-fd-border bg-fd-card p-6">
                <span className="inline-flex size-11 items-center justify-center rounded-lg border border-fd-border bg-fd-background text-brand-orange-soft">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{item.desc}</p>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}
