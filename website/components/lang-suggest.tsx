'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { homeHref } from '@/lib/locale-href';

const SUPPORTED = ['en', 'zh', 'ja', 'de'] as const;
type Lang = (typeof SUPPORTED)[number];

/** Localized prompt shown in the *target* language, plus an accept/dismiss label. */
const COPY: Record<Lang, { message: string; accept: string; dismiss: string }> = {
  en: { message: 'View this page in English?', accept: 'Switch to English', dismiss: 'Dismiss' },
  zh: { message: '是否切换到简体中文？', accept: '切换到中文', dismiss: '忽略' },
  ja: { message: 'このページを日本語で表示しますか？', accept: '日本語に切り替え', dismiss: '閉じる' },
  de: { message: 'Diese Seite auf Deutsch anzeigen?', accept: 'Zu Deutsch wechseln', dismiss: 'Schließen' },
};

const STORAGE_KEY = 'olenro:lang-suggest-dismissed';

/** Map a navigator language tag to a supported locale, if any. */
function toLocale(tag: string): Lang | null {
  const lower = tag.toLowerCase();
  if (lower.startsWith('zh')) return 'zh';
  if (lower.startsWith('ja')) return 'ja';
  if (lower.startsWith('de')) return 'de';
  if (lower.startsWith('en')) return 'en';
  return null;
}

/**
 * Non-intrusive banner that recommends switching to the visitor's browser
 * language when it differs from the page they landed on. It never redirects —
 * the choice stays with the user, and a dismissal is remembered.
 */
export function LangSuggest({ current }: { current: string }) {
  const [suggest, setSuggest] = useState<Lang | null>(null);

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) return;
    const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const tag of tags) {
      const locale = toLocale(tag);
      if (!locale) continue;
      if (locale !== current) setSuggest(locale);
      // Stop at the first recognized preference, whether it matches or not.
      return;
    }
  }, [current]);

  if (!suggest) return null;
  const copy = COPY[suggest];

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, '1');
    setSuggest(null);
  };

  return (
    <div className="border-b border-fd-border bg-fd-card/60 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-6 py-2.5 text-sm">
        <span className="text-fd-muted-foreground">{copy.message}</span>
        <Link
          href={homeHref(suggest)}
          hrefLang={suggest}
          // Banner is shown to a small slice of visitors; don't auto-prefetch
          // the target locale home (it would pull its screenshot preloads).
          prefetch={false}
          onClick={dismiss}
          className="font-medium text-brand-cyan hover:underline"
        >
          {copy.accept}
        </Link>
        <button
          type="button"
          onClick={dismiss}
          className="text-fd-muted-foreground hover:text-fd-foreground"
        >
          {copy.dismiss}
        </button>
      </div>
    </div>
  );
}
