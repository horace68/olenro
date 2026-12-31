import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/site-config';

const SHOT_WIDTHS = [480, 768, 1280, 1920] as const;

interface ResponsiveImageProps {
  /** Absolute path to the original PNG/JPG (e.g. `/screenshots/main-en.png`). */
  src: string;
  alt: string;
  width: number;
  height: number;
  /**
   * Tells the browser the rendered slot size at each breakpoint, so it picks
   * the smallest srcset entry that's still sharp. Defaults to a sensible value
   * for the centered hero card (full width on mobile, capped at ~960px).
   */
  sizes?: string;
  /** LCP candidates use eager + high priority; everything else lazy-loads. */
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Renders a `<picture>` with AVIF + WebP srcsets and a PNG fallback. The
 * pre-encoded variants are emitted by `scripts/optimize-images.ts` next to the
 * original PNG with the suffixes `-480 -768 -1280 -1920`.
 *
 * Designed for the marketing screenshots — pass the PNG path; the helper
 * derives the AVIF/WebP sibling URLs and lets the browser choose the best
 * format and size for the actual viewport. Falls back gracefully on browsers
 * without AVIF/WebP (the PNG is still in the `<img>` `src`).
 *
 * The outer `<span>` is sized with `aspect-ratio` so the layout reserves the
 * exact slot before the browser picks a `srcset` entry — zero CLS even on
 * cold loads where the AVIF/WebP/PNG paint at different ticks.
 */
export function ResponsiveImage({
  src,
  alt,
  width,
  height,
  sizes = '(min-width: 1024px) 960px, 100vw',
  priority = false,
  className,
  style,
}: ResponsiveImageProps) {
  const resolvedSrc = withBasePath(src);
  const stem = resolvedSrc.replace(/\.[^.]+$/, '');
  // Skip widths that would upscale beyond the source's intrinsic width.
  const widths = SHOT_WIDTHS.filter((w) => w <= width);
  const avifSrcSet = widths.map((w) => `${stem}-${w}.avif ${w}w`).join(', ');
  const webpSrcSet = widths.map((w) => `${stem}-${w}.webp ${w}w`).join(', ');

  // `display:block` + `aspect-ratio: width/height` keeps the wrapper at the
  // exact paint slot the image will fill. The inner `<img>` then sets
  // `width:100%; height:100%` (via the consumer's className `h-auto w-full`
  // already covers this) without layout shift.
  const wrapperStyle: CSSProperties = {
    aspectRatio: `${width} / ${height}`,
    ...style,
  };

  return (
    <picture style={wrapperStyle} className="block">
      <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'sync' : 'async'}
        className={className}
        // Aspect-ratio on the wrapper exactly matches the intrinsic image
        // ratio, so `contain` here just fills the slot with no cropping.
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </picture>
  );
}

interface LogoImageProps {
  /** Absolute path to the original PNG/JPG (e.g. `/partners/byteplus.png`). */
  src: string;
  alt: string;
  className?: string;
}

/**
 * Small brand-mark image (partner logos, tool icons). Loads the pre-encoded
 * WebP variant if available; the `<img src>` keeps the PNG/JPG as fallback.
 */
export function LogoImage({ src, alt, className }: LogoImageProps) {
  const resolvedSrc = withBasePath(src);
  const webp = resolvedSrc.replace(/\.[^.]+$/, '.webp');
  return (
    <picture>
      <source type="image/webp" srcSet={webp} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={resolvedSrc} alt={alt} className={className} loading="lazy" decoding="async" />
    </picture>
  );
}
