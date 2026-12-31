import type { Metadata } from 'next';
import { i18n, type Locale } from '@/lib/i18n';
import { href, type PagePath } from '@/lib/locale-href';
import { SITE_URL as BASE } from '@/lib/site-config';

export type { PagePath };

/** Localized <title> for the landing page (absolute — no template suffix). */
const HOME_TITLE: Record<Locale, string> = {
  en: 'Olenro — One App for Every AI Coding CLI',
  zh: 'Olenro — 一个应用，管理所有 AI 编程 CLI',
  ja: 'Olenro — すべての AI CLI を一つのアプリで',
  de: 'Olenro — Eine App für jede AI-Coding-CLI',
};

/**
 * SEO-tuned page descriptions, separate from on-page copy. Kept around the
 * 150–160 character sweet spot so Google rarely truncates them in the SERP.
 * On-page subtitles can stay longer / more marketing-flavored.
 */
const META_DESCRIPTIONS: Record<Locale, Record<PagePath, string>> = {
  en: {
    '': 'Open-source desktop app to manage Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw & Hermes — switch providers, run MCP/Skills, cost tracking, no JSON edits.',
    download:
      'Download Olenro for Windows, macOS and Linux. Free, open-source, signed installers — manage every AI coding CLI from one native Tauri 2 app.',
    changelog:
      'Release notes for Olenro — new features, fixes and provider presets across every shipped version of the AI coding CLI manager.',
  },
  zh: {
    '': 'Olenro 是开源桌面应用，统一管理 Claude Code、Codex、Gemini CLI、OpenCode、OpenClaw、Hermes 的供应商切换、MCP/Skills、代理故障转移与成本追踪 —— 无需手改 JSON 或 TOML。',
    download:
      '下载 Olenro，支持 Windows / macOS / Linux。免费开源、已签名安装包 —— 在一个原生 Tauri 2 应用中统一管理所有 AI 编程 CLI。',
    changelog:
      'Olenro 版本说明 —— 每个发布版本的新特性、修复与供应商预设更新。',
  },
  ja: {
    '': 'Olenro は、Claude Code・Codex・Gemini CLI・OpenCode・OpenClaw・Hermes のプロバイダー切替、MCP/Skills、プロキシのフェイルオーバー、コスト管理を一元化するオープンソースのデスクトップアプリです。',
    download:
      'Windows・macOS・Linux 向け Olenro のダウンロード。署名済み・無料・オープンソース。すべての AI コーディング CLI を Tauri 2 製ネイティブアプリ一つで管理。',
    changelog:
      'Olenro のリリースノート —— 各バージョンの新機能・修正・プロバイダープリセットの更新を掲載。',
  },
  de: {
    '': 'Open-Source-Desktop-App für Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw & Hermes — Provider-Wechsel, MCP/Skills, Failover und Kostenverfolgung.',
    download:
      'Olenro für Windows, macOS und Linux herunterladen. Kostenlos, Open Source, signiert — alle AI-Coding-CLIs in einer nativen Tauri-2-App verwalten.',
    changelog:
      'Versionshinweise zu Olenro — neue Funktionen, Fehlerbehebungen und Provider-Presets in jeder veröffentlichten Version.',
  },
};

/** Open Graph locale codes for each supported language. */
const OG_LOCALE: Record<Locale, string> = {
  en: 'en_US',
  zh: 'zh_CN',
  ja: 'ja_JP',
  de: 'de_DE',
};

/**
 * Build per-locale metadata with a canonical URL, hreflang alternates, and a
 * complete OG/Twitter card. Next deep-merges page metadata into the root, but
 * for `openGraph` it replaces nested objects wholesale — so anything we want
 * present on a per-page basis (image, locale, type) has to be set here.
 */
export function pageMetadata(lang: string, path: PagePath): Metadata {
  const locale = (i18n.languages as string[]).includes(lang) ? (lang as Locale) : 'en';

  const languages: Record<string, string> = {};
  for (const l of i18n.languages) languages[l] = BASE + href(l, path);
  languages['x-default'] = BASE + href('en', path);
  const canonical = BASE + href(locale, path);

  const description = META_DESCRIPTIONS[locale][path];

  let title: Metadata['title'];
  if (path === '') {
    title = { absolute: HOME_TITLE[locale] };
  } else if (path === 'download') {
    // Same short titles as the on-page heading, suffix added by the template.
    title = locale === 'en' ? 'Download Olenro'
      : locale === 'zh' ? '下载 Olenro'
      : locale === 'ja' ? 'Olenro をダウンロード'
      : 'Olenro herunterladen';
  } else {
    title = locale === 'en' ? 'Changelog'
      : locale === 'zh' ? '更新日志'
      : locale === 'ja' ? '変更履歴'
      : 'Änderungsprotokoll';
  }

  const ogTitle = typeof title === 'object' && title && 'absolute' in title ? title.absolute : `${title} · Olenro`;
  const alternateLocale = (i18n.languages as Locale[])
    .filter((l) => l !== locale)
    .map((l) => OG_LOCALE[l]);

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: 'website',
      siteName: 'Olenro',
      title: ogTitle as string,
      description,
      url: canonical,
      locale: OG_LOCALE[locale],
      alternateLocale,
      // Next emits the build-time `app/opengraph-image.tsx` here automatically
      // when this key is omitted, but the locale-aware page metadata overrides
      // openGraph wholesale — so we list the image explicitly to keep it.
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: ogTitle as string,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle as string,
      description,
      images: ['/twitter-image'],
    },
  };
}
