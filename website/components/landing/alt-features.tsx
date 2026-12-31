'use client';

import type { LandingDict } from '@/lib/landing';
import { SlideIn } from '@/components/landing/primitives';
import { IconBolt, IconCheck, IconLayers, IconShield } from '@/components/icons';
import { ResponsiveImage } from '@/components/responsive-image';

const ROW_ICONS = [IconBolt, IconLayers, IconShield];

export function AltFeatures({
  dict,
  shots,
}: {
  dict: LandingDict['altFeatures'];
  /**
   * Optional per-row screenshots. When an entry for a row index is provided,
   * its HTML mock is replaced with the image; rows without an entry keep
   * their mocks. Settings (row 0) and Proxy (row 2) are real screenshots;
   * the "No more hand-editing JSON" row (1) has no matching asset.
   */
  shots?: Partial<Record<number, { shot: string; width: number; height: number }>>;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl space-y-20 px-6 py-24">
      {dict.items.map((row, i) => {
        const Icon = ROW_ICONS[i] ?? IconBolt;
        const flip = i % 2 === 1;
        const screenshot = shots?.[i];
        return (
          <div
            key={row.title}
            className="grid items-center gap-10 lg:grid-cols-2"
          >
            <SlideIn from={flip ? 'right' : 'left'} className={flip ? 'lg:order-2' : ''}>
              <span className="inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-orange-soft">
                {row.eyebrow}
              </span>
              <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{row.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-fd-muted-foreground">{row.desc}</p>
              <ul className="mt-6 space-y-3">
                {row.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-sm">
                    <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-cyan/15 text-brand-cyan">
                      <IconCheck className="size-3.5" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </SlideIn>

            <SlideIn from={flip ? 'left' : 'right'} className={flip ? 'lg:order-1' : ''}>
              {screenshot ? (
                <ScreenshotPanel
                  shot={screenshot.shot}
                  alt={row.title}
                  width={screenshot.width}
                  height={screenshot.height}
                />
              ) : (
                <MockPanel Icon={Icon} points={row.points} accent={i} />
              )}
            </SlideIn>
          </div>
        );
      })}
    </section>
  );
}

function ScreenshotPanel({
  shot,
  alt,
  width,
  height,
}: {
  shot: string;
  alt: string;
  width: number;
  height: number;
}) {
  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-6 rounded-3xl opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,0.22), transparent)' }}
      />
      <div className="relative overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-2xl shadow-black/40">
        <ResponsiveImage
          src={shot}
          alt={alt}
          width={width}
          height={height}
          sizes="(min-width: 1024px) 560px, 100vw"
          className="block h-auto w-full"
        />
      </div>
    </div>
  );
}

function MockPanel({
  Icon,
  points,
  accent,
}: {
  Icon: (p: { className?: string }) => React.ReactNode;
  points: string[];
  accent: number;
}) {
  const glow =
    accent % 2 === 0
      ? 'rgba(34,211,238,0.22)'
      : 'rgba(249,115,22,0.2)';
  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-6 rounded-3xl opacity-70 blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${glow}, transparent)` }}
      />
      <div className="relative overflow-hidden rounded-xl border border-fd-border bg-fd-card p-6 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-3 border-b border-fd-border pb-4">
          <span className="inline-flex size-10 items-center justify-center rounded-lg border border-fd-border bg-fd-background text-brand-cyan">
            <Icon className="size-5" />
          </span>
          <div className="h-2 w-28 rounded-full bg-fd-muted" />
        </div>
        <div className="mt-4 space-y-3 font-mono text-xs">
          {points.map((p, idx) => (
            <div
              key={p}
              className="flex items-center justify-between rounded-lg border border-fd-border bg-fd-background/60 px-3 py-2.5"
            >
              <span className="flex items-center gap-2">
                <span className={`size-2 rounded-full ${idx === 0 ? 'bg-brand-cyan' : 'bg-fd-muted-foreground/40'}`} />
                <span className="not-italic text-fd-foreground">{p}</span>
              </span>
              {idx === 0 ? (
                <span className="rounded-full bg-brand-cyan/20 px-2 py-0.5 text-[10px] text-brand-cyan">on</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
