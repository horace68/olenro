'use client';

import type { LandingDict } from '@/lib/landing';
import { Reveal, SlideIn } from '@/components/landing/primitives';
import { IconCheck } from '@/components/icons';
import { ResponsiveImage } from '@/components/responsive-image';

export function DashboardBand({
  dict,
  lang,
  shot,
}: {
  dict: LandingDict['dashboard'];
  lang: string;
  shot: string;
}) {
  return (
    <section className="border-y border-fd-border bg-fd-card/30">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
        <SlideIn from="left">
          <span className="inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-cyan">
            {dict.eyebrow}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{dict.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-fd-muted-foreground">{dict.desc}</p>
          <ul className="mt-6 space-y-3">
            {dict.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-cyan/15 text-brand-cyan">
                  <IconCheck className="size-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </SlideIn>

        <SlideIn from="right">
          <div className="relative">
            <div
              className="pointer-events-none absolute inset-6 rounded-3xl opacity-60 blur-3xl"
              style={{ background: 'linear-gradient(120deg, rgba(34,211,238,0.2), rgba(249,115,22,0.18))' }}
            />
            <div className="relative overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-2xl shadow-black/40">
              {/* Source screenshots are 2390x1726. The intrinsic aspect ratio
                  keeps the rendered card in proportion at every width. */}
              <ResponsiveImage
                src={shot}
                alt={dict.title}
                width={2390}
                height={1726}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="block h-auto w-full"
              />
            </div>
          </div>
        </SlideIn>
      </div>
    </section>
  );
}
