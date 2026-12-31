'use client';

import Link from 'next/link';
import type { LandingDict } from '@/lib/landing';
import type { Partner } from '@/components/landing/landing-page';
import { Reveal } from '@/components/landing/primitives';
import { LogoMark } from '@/components/logo';
import { IconArrowRight } from '@/components/icons';
import { LogoImage } from '@/components/responsive-image';

export function IntegrationsOrbit({
  dict,
  partners,
  lang,
}: {
  dict: LandingDict['integrate'];
  partners: Partner[];
  lang: string;
}) {
  const outer = partners.slice(0, 8);
  const inner = partners.slice(8, 14);

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.heading}</h2>
        <p className="mt-4 text-fd-muted-foreground">{dict.sub}</p>
        <Link
          href={`/${lang}/docs`}
          className="mt-6 inline-flex items-center gap-1 rounded-lg border border-fd-border bg-fd-card px-4 py-2 text-sm font-semibold transition-colors hover:bg-fd-accent"
        >
          {dict.cta}
          <IconArrowRight className="size-4" />
        </Link>
      </Reveal>

      <div
        className="relative mx-auto mt-10 h-[24rem] w-full max-w-xl overflow-hidden"
        style={{
          maskImage:
            'radial-gradient(circle at center, black 55%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(circle at center, black 55%, transparent 95%)',
        }}
      >
        {/* Center sphere */}
        <div className="absolute left-1/2 top-1/2 z-10 flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-brand-cyan/30 bg-fd-card shadow-2xl shadow-brand-cyan/20">
          <div
            className="absolute inset-0 rounded-full opacity-70 blur-xl"
            style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,0.5), rgba(249,115,22,0.3), transparent)' }}
          />
          <LogoMark className="relative size-10 text-fd-foreground" />
        </div>

        {/* Static ring guides */}
        <Ring size={208} />
        <Ring size={336} />

        {/* Orbiting logos */}
        <OrbitRing logos={inner} radius={104} duration="26s" />
        <OrbitRing logos={outer} radius={168} duration="40s" reverse />
      </div>
    </section>
  );
}

function Ring({ size }: { size: number }) {
  return (
    <div
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-fd-border/70"
      style={{ width: size, height: size }}
    />
  );
}

function OrbitRing({
  logos,
  radius,
  duration,
  reverse,
}: {
  logos: Partner[];
  radius: number;
  duration: string;
  reverse?: boolean;
}) {
  if (logos.length === 0) return null;
  return (
    <div
      className={`absolute inset-0 ${reverse ? 'animate-orbit-rev' : 'animate-orbit'}`}
      style={{ animationDuration: duration }}
    >
      {logos.map((p, i) => {
        const theta = (i / logos.length) * Math.PI * 2;
        const x = Math.cos(theta) * radius;
        const y = Math.sin(theta) * radius;
        return (
          <div
            key={p.src}
            className="absolute left-1/2 top-1/2"
            style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}
          >
            <div
              className={reverse ? 'animate-orbit' : 'animate-orbit-rev'}
              style={{ animationDuration: duration }}
            >
              <div className="flex size-12 items-center justify-center rounded-xl border border-fd-border bg-white/90 shadow-lg shadow-black/30">
                <LogoImage
                  src={p.src}
                  alt={p.name}
                  className="max-h-7 max-w-8 object-contain"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
