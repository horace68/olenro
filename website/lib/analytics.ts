/**
 * GA4 analytics — typed wrapper around `window.gtag`.
 *
 * All call sites should go through this module so event names + param shapes
 * stay consistent (and the GA4 admin console has exactly one place to mark
 * `download_click` as a conversion).
 *
 * SSR-safe: every function no-ops when `window` is undefined or when gtag
 * hasn't loaded yet. gtag itself queues events onto `window.dataLayer` until
 * the loader script has run, so calls that race the loader still get through.
 */

export const GA_MEASUREMENT_ID = 'G-CGE3T4V6N6';

/** Param shape shared by every custom event. Keep keys snake_case (GA4 convention). */
export type AnalyticsParams = Record<
  string,
  string | number | boolean | null | undefined
>;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

/** Low-level: send a custom event to GA4. No-op on the server. */
export function trackEvent(name: string, params?: AnalyticsParams): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
}

/** High-level: download-intent click. Marked as a conversion in GA4 admin. */
export function trackDownloadClick(params: {
  location: string;
  lang: string;
  platform?: string;
  asset?: string;
  version?: string;
  recommended?: boolean;
}): void {
  trackEvent('download_click', params);
}

/** High-level: the visitor reached the /download page (funnel upper step). */
export function trackDownloadPageView(params: {
  lang: string;
  recommendedPlatform?: string | null;
}): void {
  trackEvent('download_page_view', params);
}

/** High-level: visitor chose the "view all releases on GitHub" fallback link. */
export function trackDownloadFallbackClick(params: {
  location: string;
  lang: string;
}): void {
  trackEvent('download_fallback_click', params);
}
