'use client';

import type { LandingDict } from '@/lib/landing';
import type { Partner } from '@/components/landing/landing-page';
import { CountUp, Marquee, Reveal } from '@/components/landing/primitives';
import { LogoImage } from '@/components/responsive-image';

export function TrustedBy({
  dict,
  partners,
  stars,
}: {
  dict: LandingDict['trustedBy'];
  partners: Partner[];
  stars: number | null;
}) {
  return (
    <section className="border-b border-fd-border py-14">
      <div className="mx-auto w-full max-w-6xl px-6">
        <Reveal className="text-center text-sm font-medium uppercase tracking-wider text-fd-muted-foreground">
          {dict.heading}
        </Reveal>

        <Reveal delay={0.05} className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Stat
            value={
              stars !== null ? (
                <CountUp value={stars} suffix="+" />
              ) : (
                <span className="opacity-40">—</span>
              )
            }
            label={dict.starsLabel}
          />
          {dict.metrics.map((m) => (
            <Stat key={m.label} value={m.value} label={m.label} />
          ))}
        </Reveal>
      </div>

      {partners.length > 0 ? (
        <div className="mt-12">
          <Marquee>
            {partners.map((p) => (
              <div
                key={p.src}
                className="flex h-12 w-28 items-center justify-center rounded-lg border border-fd-border bg-white/90 px-3"
              >
                <LogoImage
                  src={p.src}
                  alt={p.name}
                  className="max-h-7 w-auto object-contain"
                />
              </div>
            ))}
          </Marquee>
        </div>
      ) : null}
    </section>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold tracking-tight text-gradient-brand sm:text-4xl">
        {value}
      </div>
      <div className="mt-1 text-sm text-fd-muted-foreground">{label}</div>
    </div>
  );
}
