'use client';

import { useEffect, useRef, useState } from 'react';
import type { LandingDict } from '@/lib/landing';
import { Reveal, Stagger, StaggerItem } from '@/components/landing/primitives';

export function Steps({ dict }: { dict: LandingDict['steps'] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  // Observe the section so the connecting line animates in on scroll.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: '-80px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="border-t border-fd-border bg-fd-card/30">
      <div className="mx-auto w-full max-w-6xl px-6 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.heading}</h2>
          <p className="mt-4 text-fd-muted-foreground">{dict.sub}</p>
        </Reveal>

        <div
          ref={ref}
          data-steps-visible={visible ? 'true' : 'false'}
          className="relative mt-16"
        >
          {/* Connecting line — drawn in on scroll via CSS scaleX (see global.css). */}
          <div
            aria-hidden
            data-steps-line
            className="absolute left-0 right-0 top-7 hidden h-px lg:block"
          />

          <Stagger className="relative grid gap-8 lg:grid-cols-3">
            {dict.items.map((step, i) => (
              <StaggerItem key={step.title} index={i}>
                <div className="text-center lg:text-left">
                  <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-brand-cyan/40 bg-fd-card text-lg font-bold text-brand-cyan shadow-lg shadow-brand-cyan/10 lg:mx-0">
                    {i + 1}
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{step.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
