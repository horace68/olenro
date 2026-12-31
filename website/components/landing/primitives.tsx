'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Lightweight replacement for the Framer Motion primitives we used on
 * landing. Everything here is CSS transitions + a tiny IntersectionObserver
 * — together about 1 KiB gzipped vs. the ~150 KiB Motion bundle.
 *
 * All entrance effects honor `prefers-reduced-motion`: they still fade in, but
 * any translate/scale is dropped so users with motion sensitivity aren't
 * jostled.
 */

/** Detect once whether the visitor has prefers-reduced-motion. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(m.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

interface InViewOpts {
  rootMargin?: string;
  once?: boolean;
}

/** Fire `true` the first time the element enters the viewport. */
function useInView<T extends Element>(opts: InViewOpts = {}): {
  ref: React.RefObject<T | null>;
  inView: boolean;
} {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  const { rootMargin = '-80px', once = true } = opts;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) io.disconnect();
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once]);

  return { ref, inView };
}

type Direction = 'up' | 'down' | 'left' | 'right';

function offsetStyle(direction: Direction, distance: number): string {
  switch (direction) {
    case 'up':
      return `translate3d(0, ${distance}px, 0)`;
    case 'down':
      return `translate3d(0, -${distance}px, 0)`;
    case 'left':
      return `translate3d(-${distance}px, 0, 0)`;
    case 'right':
      return `translate3d(${distance}px, 0, 0)`;
  }
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Translation distance in pixels. Defaults to 24. */
  y?: number;
}

/** Fade + slide up when scrolled into view. */
export function Reveal({ children, className, delay = 0, y = 24 }: RevealProps) {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();

  const style: CSSProperties = {
    opacity: inView ? 1 : 0,
    transform: inView ? 'translate3d(0,0,0)' : offsetStyle('up', reduce ? 0 : y),
    transition: `opacity 0.6s ${EASE_OUT}, transform 0.6s ${EASE_OUT}`,
    transitionDelay: `${delay}s`,
    willChange: 'opacity, transform',
  };

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

interface SlideInProps {
  children: ReactNode;
  className?: string;
  from?: 'left' | 'right';
  delay?: number;
}

/** Slide in from a horizontal direction when in view. */
export function SlideIn({ children, className, from = 'left', delay = 0 }: SlideInProps) {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const distance = reduce ? 0 : 48;

  const style: CSSProperties = {
    opacity: inView ? 1 : 0,
    transform: inView ? 'translate3d(0,0,0)' : offsetStyle(from, distance),
    transition: `opacity 0.7s ${EASE_OUT}, transform 0.7s ${EASE_OUT}`,
    transitionDelay: `${delay}s`,
    willChange: 'opacity, transform',
  };

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

/**
 * Stagger container — passes a delay down to each `<StaggerItem>` via CSS
 * variables based on its DOM order. The container observes its own viewport
 * intersection and switches the visible state on its children together.
 */
interface StaggerProps {
  children: ReactNode;
  className?: string;
  /** Per-item delay in seconds (defaults to 0.09s like Motion `staggerChildren`). */
  gap?: number;
}

export function Stagger({ children, className, gap = 0.09 }: StaggerProps) {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-stagger-visible={inView ? 'true' : 'false'}
      data-stagger-reduce={reduce ? 'true' : 'false'}
      // `--stagger-gap` lets <StaggerItem> compute its per-child delay from
      // its index via inline style at render time.
      style={{ ['--stagger-gap' as string]: `${gap}s` }}
      className={className}
    >
      {children}
    </div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  /** 0-based position within the Stagger container. */
  index: number;
  y?: number;
}

export function StaggerItem({ children, className, index, y = 24 }: StaggerItemProps) {
  return (
    <div
      data-stagger-item
      className={className}
      // The container flips `data-stagger-visible`; the item reads its index
      // from inline custom prop, picks the right delay, and animates via CSS.
      style={
        {
          '--stagger-index': index,
          '--stagger-y': `${y}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

interface CountUpProps {
  value: number;
  className?: string;
  suffix?: string;
}

/** Count from 0 to `value` once when scrolled into view (rAF, no library). */
export function CountUp({ value, className, suffix = '' }: CountUpProps) {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>({ rootMargin: '-60px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce || value <= 0) {
      setDisplay(value);
      return;
    }
    const duration = 1500;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic — matches Motion's "easeOut" feel.
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

interface MarqueeProps {
  children: ReactNode;
  reverse?: boolean;
  className?: string;
}

/** Seamless horizontal marquee. Pure CSS — children duplicated for the loop. */
export function Marquee({ children, reverse = false, className }: MarqueeProps) {
  return (
    <div className={`mask-fade-x overflow-hidden ${className ?? ''}`}>
      <div
        className={`flex w-max items-center gap-4 ${
          reverse ? 'animate-marquee-rev' : 'animate-marquee'
        }`}
      >
        <div className="flex shrink-0 items-center gap-4">{children}</div>
        <div className="flex shrink-0 items-center gap-4" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Cyan→orange shimmering gradient text. */
export function GradientText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`text-gradient-brand shimmer-text ${className ?? ''}`}>
      {children}
    </span>
  );
}
