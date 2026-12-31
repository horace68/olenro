'use client';

import type { Dict } from '@/lib/content';
import { Reveal, Stagger, StaggerItem } from '@/components/landing/primitives';
import {
  IconChart,
  IconLayers,
  IconPlug,
  IconShuffle,
} from '@/components/icons';

const ICONS = [IconLayers, IconShuffle, IconPlug, IconChart];

export function FeatureCards({ dict }: { dict: Dict }) {
  const items = dict.features.items.slice(0, 4);

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {dict.features.heading}
        </h2>
        <p className="mt-4 text-fd-muted-foreground">{dict.features.subheading}</p>
      </Reveal>

      <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => {
          const Icon = ICONS[i] ?? IconLayers;
          return (
            <StaggerItem key={item.title} index={i}>
              <div className="group relative h-full overflow-hidden rounded-xl border border-fd-border bg-fd-card p-6 transition-colors hover:border-brand-cyan/40">
                <div className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,0.4), transparent)' }}
                />
                <span className="relative inline-flex size-11 items-center justify-center rounded-lg border border-fd-border bg-fd-background text-brand-cyan transition-colors group-hover:border-brand-cyan/40">
                  <Icon className="size-5" />
                </span>
                <h3 className="relative mt-5 text-base font-semibold">{item.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                  {item.desc}
                </p>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}
