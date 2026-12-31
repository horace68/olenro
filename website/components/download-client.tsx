'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  detectPlatform,
  formatBytes,
  RELEASES_URL,
  type ParsedRelease,
  type Platform,
} from '@/lib/github';
import type { Dict } from '@/lib/content';
import { IconArrowRight, IconDownload } from '@/components/icons';
import {
  trackDownloadClick,
  trackDownloadFallbackClick,
  trackDownloadPageView,
} from '@/lib/analytics';

const PLATFORM_GLYPH: Record<Platform, string> = {
  macos: '🍎',
  windows: '⊞',
  linux: '🐧',
};

export function DownloadClient({
  dict,
  release,
  lang,
}: {
  dict: Dict;
  release: ParsedRelease | null;
  lang: string;
}) {
  const t = dict.download;

  const [userPlatform, setUserPlatform] = useState<Platform | null>(null);

  // Use the static platform order for the first render, then personalize it.
  useEffect(() => {
    const platform = detectPlatform(navigator.userAgent);
    setUserPlatform(platform);
    trackDownloadPageView({ lang, recommendedPlatform: platform });
  }, [lang]);

  const orderedPlatforms = useMemo(() => {
    if (!release) return [];
    if (!userPlatform) return release.platforms;
    return [...release.platforms].sort((a, b) =>
      a.platform === userPlatform ? -1 : b.platform === userPlatform ? 1 : 0,
    );
  }, [release, userPlatform]);

  if (!release) {
    return (
      <div className="rounded-xl border border-fd-border bg-fd-card p-6">
        <p className="text-fd-muted-foreground">{t.error}</p>
        <a
          href={RELEASES_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-cyan px-4 py-2 text-sm font-semibold text-brand-darker"
          onClick={() =>
            trackDownloadFallbackClick({ location: 'download_page_error', lang })
          }
        >
          {t.viewAllReleases}
          <IconArrowRight className="size-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fd-muted-foreground">
        <span className="rounded-full border border-brand-cyan/40 bg-brand-cyan/10 px-3 py-1 font-semibold text-brand-cyan">
          {t.latestVersion} {release.version}
        </span>
        {release.publishedAt ? (
          <span>
            {t.published}{' '}
            {new Date(release.publishedAt).toLocaleDateString(lang, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              timeZone: 'UTC',
            })}
          </span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {orderedPlatforms.map((pd) => {
          const recommended = pd.platform === userPlatform;
          return (
            <div
              key={pd.platform}
              className={`rounded-xl border bg-fd-card p-6 ${
                recommended
                  ? 'border-brand-cyan/50 ring-1 ring-brand-cyan/30'
                  : 'border-fd-border'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  <span aria-hidden className="text-xl">
                    {PLATFORM_GLYPH[pd.platform]}
                  </span>
                  {dict.platformNames[pd.platform]}
                </h3>
                {recommended ? (
                  <span className="rounded-full bg-brand-cyan/20 px-2 py-0.5 text-[10px] font-medium text-brand-cyan">
                    {t.recommendedForYou}
                  </span>
                ) : null}
              </div>

              <ul className="mt-5 space-y-2">
                {pd.assets.map((asset) => (
                  <li key={asset.url}>
                    <a
                      href={asset.url}
                      onClick={() =>
                        trackDownloadClick({
                          location: 'download_page',
                          lang,
                          platform: pd.platform,
                          asset: asset.label,
                          version: release.version,
                          recommended: asset.recommended,
                        })
                      }
                      className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                        asset.recommended
                          ? 'border-brand-cyan/40 bg-brand-cyan/10 hover:bg-brand-cyan/15'
                          : 'border-fd-border hover:bg-fd-accent'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <IconDownload className="size-4 shrink-0 text-brand-cyan" />
                        <span className="truncate">{asset.label}</span>
                      </span>
                      {asset.size ? (
                        <span className="shrink-0 text-xs text-fd-muted-foreground">
                          {formatBytes(asset.size)}
                        </span>
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <a
        href={RELEASES_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-cyan hover:underline"
        onClick={() =>
          trackDownloadFallbackClick({ location: 'download_page_bottom', lang })
        }
      >
        {t.viewAllReleases}
        <IconArrowRight className="size-4" />
      </a>
    </div>
  );
}
