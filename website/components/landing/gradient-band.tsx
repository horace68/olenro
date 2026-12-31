'use client';

import type { LandingDict } from '@/lib/landing';
import { Reveal } from '@/components/landing/primitives';

export function GradientBand({ dict }: { dict: LandingDict['aiPowered'] }) {
  return (
    <section className="relative overflow-hidden py-20">
      <div
        className="animate-pulse-glow pointer-events-none absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,0.18), rgba(249,115,22,0.14), transparent)' }}
      />
      <Reveal className="relative mx-auto max-w-4xl px-6 text-center">
        <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">
          <span className="text-fd-foreground">{dict.pre}</span>{' '}
          <span className="text-gradient-brand shimmer-text">{dict.gradient}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-fd-muted-foreground">{dict.sub}</p>
      </Reveal>
    </section>
  );
}
