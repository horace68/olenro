'use client';

import type { Dict } from '@/lib/content';
import { Reveal } from '@/components/landing/primitives';
import { IconDownload } from '@/components/icons';
import { TrackedLink } from '@/components/tracked-link';

export function FinalCta({ dict, lang }: { dict: Dict; lang: string }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16">
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl border border-brand-cyan/30 bg-fd-card px-8 py-16 text-center">
          <div
            className="animate-pulse-glow pointer-events-none absolute inset-0 opacity-50 blur-3xl"
            style={{ background: 'radial-gradient(closest-side at 30% 0, rgba(249,115,22,0.3), transparent), radial-gradient(closest-side at 70% 100%, rgba(34,211,238,0.3), transparent)' }}
          />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.finalCta.heading}</h2>
            <p className="mx-auto mt-4 max-w-xl text-fd-muted-foreground">{dict.finalCta.subheading}</p>
            <TrackedLink
              href={`/${lang}/download`}
              eventName="download_click"
              eventParams={{ location: 'final_cta', lang }}
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-cyan px-6 py-3 text-sm font-semibold text-brand-darker shadow-lg shadow-brand-cyan/20 transition-colors hover:bg-brand-cyan-soft"
            >
              <IconDownload className="size-4" />
              {dict.finalCta.button}
            </TrackedLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
