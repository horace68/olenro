import type { Locale } from '@/lib/i18n';

export interface FeatureItem {
  title: string;
  desc: string;
}

export interface Dict {
  nav: {
    docs: string;
    download: string;
    changelog: string;
  };
  hero: {
    badge: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    ctaDownload: string;
    ctaGithub: string;
    ctaDocs: string;
  };
  apps: {
    heading: string;
    subheading: string;
  };
  features: {
    heading: string;
    subheading: string;
    items: FeatureItem[];
  };
  screenshots: {
    heading: string;
    subheading: string;
    tabMain: string;
    tabAdd: string;
  };
  partners: {
    heading: string;
  };
  finalCta: {
    heading: string;
    subheading: string;
    button: string;
  };
  footer: {
    tagline: string;
    product: string;
    resources: string;
    license: string;
    rights: string;
    officialNote: string;
  };
  download: {
    title: string;
    subtitle: string;
    recommendedForYou: string;
    latestVersion: string;
    published: string;
    recommended: string;
    packageManagers: string;
    copy: string;
    copied: string;
    loading: string;
    error: string;
    retry: string;
    viewAllReleases: string;
    allPlatforms: string;
  };
  changelog: {
    title: string;
    subtitle: string;
    viewOnGithub: string;
  };
  docs: {
    fallbackNotice: string;
  };
  platformNames: {
    macos: string;
    windows: string;
    linux: string;
  };
}

const platformNames = {
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
};

export const dictionaries: Record<Locale, Dict> = {
  en: {
    nav: { docs: 'Docs', download: 'Download', changelog: 'Changelog' },
    hero: {
      badge: 'Open source · Tauri 2 · Windows / macOS / Linux',
      title: 'One App.',
      titleAccent: 'Every AI CLI.',
      subtitle:
        'Olenro is a desktop app that unifies provider switching, MCP & Skills, proxy failover and cost tracking for Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw and more — no more hand-editing JSON or TOML.',
      ctaDownload: 'Download',
      ctaGithub: 'View on GitHub',
      ctaDocs: 'Read the docs',
    },
    apps: {
      heading: 'One interface for every AI coding CLI',
      subheading:
        'Dedicated presets and configuration management for each supported tool.',
    },
    features: {
      heading: 'Everything you need to manage AI coding tools',
      subheading: 'Stop editing config files by hand. Olenro does it for you.',
      items: [
        {
          title: 'Provider Management',
          desc: '50+ built-in presets across 5 CLI tools. Import with one click, switch instantly, drag to reorder, import/export.',
        },
        {
          title: 'Proxy & Failover',
          desc: 'Local proxy with hot-switching, format conversion, auto-failover, circuit breaker and provider health monitoring.',
        },
        {
          title: 'MCP, Prompts & Skills',
          desc: 'One panel to manage MCP servers, prompts and Skills across apps with bidirectional sync and Deep Link import.',
        },
        {
          title: 'Usage & Cost Tracking',
          desc: 'Track spending, requests and tokens with trend charts, detailed logs and custom per-model pricing.',
        },
        {
          title: 'System Tray Quick Switch',
          desc: 'Switch providers instantly from the tray menu — no need to open the full app.',
        },
        {
          title: 'Cloud Sync',
          desc: 'Sync provider data across devices via Dropbox, OneDrive, iCloud or WebDAV, backed by atomic SQLite writes.',
        },
      ],
    },
    screenshots: {
      heading: 'See it in action',
      subheading: 'A clean, native interface on every platform.',
      tabMain: 'Main Interface',
      tabAdd: 'Add Provider',
    },
    partners: { heading: 'Works with providers you already use' },
    finalCta: {
      heading: 'Ready to simplify your AI coding setup?',
      subheading: 'Free and open source. Available for Windows, macOS and Linux.',
      button: 'Download Olenro',
    },
    footer: {
      tagline: 'The all-in-one manager for AI coding CLI tools.',
      product: 'Product',
      resources: 'Resources',
      license: 'MIT Licensed',
      rights: 'Olenro. Built with Tauri 2.',
      officialNote: 'The only official website is olenro.com',
    },
    download: {
      title: 'Download Olenro',
      subtitle: 'Free and open source. Choose your platform below.',
      recommendedForYou: 'Recommended for your system',
      latestVersion: 'Latest version',
      published: 'Released',
      recommended: 'Recommended',
      packageManagers: 'Or install via package manager',
      copy: 'Copy',
      copied: 'Copied',
      loading: 'Fetching the latest release…',
      error: 'Could not load releases from GitHub.',
      retry: 'Retry',
      viewAllReleases: 'View all releases on GitHub',
      allPlatforms: 'All platforms',
    },
    changelog: {
      title: 'Changelog',
      subtitle: 'Notable changes for each release.',
      viewOnGithub: 'Full changelog on GitHub',
    },
    docs: {
      fallbackNotice:
        'This page is not yet available in your language — showing the English version.',
    },
    platformNames,
  },

  zh: {
    nav: { docs: '文档', download: '下载', changelog: '更新日志' },
    hero: {
      badge: '开源 · Tauri 2 · Windows / macOS / Linux',
      title: '一个应用，',
      titleAccent: '管好所有 AI CLI。',
      subtitle:
        'Olenro 是一款桌面应用，为 Claude Code、Codex、Gemini CLI、OpenCode、OpenClaw 等工具统一管理供应商切换、MCP 与 Skills、代理故障转移和成本追踪 —— 不必再手动编辑 JSON 或 TOML。',
      ctaDownload: '立即下载',
      ctaGithub: '在 GitHub 查看',
      ctaDocs: '阅读文档',
    },
    apps: {
      heading: '一个界面，管理所有 AI 编程 CLI',
      subheading: '为每个支持的工具提供专属预设与配置管理。',
    },
    features: {
      heading: '管理 AI 编程工具所需的一切',
      subheading: '告别手动改配置文件，交给 Olenro。',
      items: [
        {
          title: '供应商管理',
          desc: '5 大 CLI 工具、50+ 内置预设。一键导入、即时切换、拖拽排序、导入导出。',
        },
        {
          title: '代理与故障转移',
          desc: '本地代理热切换、格式转换、自动故障转移、熔断器与供应商健康监控。',
        },
        {
          title: 'MCP / Prompts / Skills',
          desc: '一个面板跨应用管理 MCP 服务器、提示词与 Skills，双向同步、Deep Link 导入。',
        },
        {
          title: '用量与成本追踪',
          desc: '统计支出、请求与 Token，提供趋势图表、详细日志与自定义模型定价。',
        },
        {
          title: '托盘快速切换',
          desc: '从系统托盘菜单即时切换供应商，无需打开完整应用。',
        },
        {
          title: '云同步',
          desc: '通过 Dropbox、OneDrive、iCloud 或 WebDAV 跨设备同步，SQLite 原子写入保护数据。',
        },
      ],
    },
    screenshots: {
      heading: '实际体验',
      subheading: '在每个平台上都是干净的原生界面。',
      tabMain: '主界面',
      tabAdd: '添加供应商',
    },
    partners: { heading: '兼容你正在使用的供应商' },
    finalCta: {
      heading: '准备好简化你的 AI 编程配置了吗？',
      subheading: '免费开源，支持 Windows、macOS 和 Linux。',
      button: '下载 Olenro',
    },
    footer: {
      tagline: 'AI 编程 CLI 工具的一站式管理器。',
      product: '产品',
      resources: '资源',
      license: 'MIT 许可证',
      rights: 'Olenro. 基于 Tauri 2 构建。',
      officialNote: '唯一官方网站是 olenro.com',
    },
    download: {
      title: '下载 Olenro',
      subtitle: '免费开源，选择你的平台。',
      recommendedForYou: '为你的系统推荐',
      latestVersion: '最新版本',
      published: '发布于',
      recommended: '推荐',
      packageManagers: '或通过包管理器安装',
      copy: '复制',
      copied: '已复制',
      loading: '正在获取最新版本…',
      error: '无法从 GitHub 加载发布信息。',
      retry: '重试',
      viewAllReleases: '在 GitHub 查看全部版本',
      allPlatforms: '全部平台',
    },
    changelog: {
      title: '更新日志',
      subtitle: '每个版本的重要变更。',
      viewOnGithub: '在 GitHub 查看完整日志',
    },
    docs: {
      fallbackNotice: '该页面暂无你所选语言的版本 —— 当前显示英文版。',
    },
    platformNames,
  },

  ja: {
    nav: { docs: 'ドキュメント', download: 'ダウンロード', changelog: '変更履歴' },
    hero: {
      badge: 'オープンソース · Tauri 2 · Windows / macOS / Linux',
      title: '一つのアプリで、',
      titleAccent: 'すべての AI CLI を。',
      subtitle:
        'Olenro は、Claude Code・Codex・Gemini CLI・OpenCode・OpenClaw などのプロバイダー切り替え、MCP と Skills、プロキシのフェイルオーバー、コスト管理を一元化するデスクトップアプリです。JSON や TOML を手で編集する必要はありません。',
      ctaDownload: 'ダウンロード',
      ctaGithub: 'GitHub で見る',
      ctaDocs: 'ドキュメントを読む',
    },
    apps: {
      heading: 'すべての AI コーディング CLI を一つの画面で',
      subheading: '対応ツールごとに専用プリセットと設定管理を提供します。',
    },
    features: {
      heading: 'AI コーディングツール管理に必要なすべて',
      subheading: '設定ファイルの手動編集はもう不要。Olenro が代わりに行います。',
      items: [
        {
          title: 'プロバイダー管理',
          desc: '5 つの CLI ツール、50+ のプリセット。ワンクリックで取り込み、即時切り替え、並べ替え、インポート/エクスポート。',
        },
        {
          title: 'プロキシとフェイルオーバー',
          desc: 'ローカルプロキシのホット切り替え、フォーマット変換、自動フェイルオーバー、サーキットブレーカー、ヘルス監視。',
        },
        {
          title: 'MCP / プロンプト / Skills',
          desc: '複数アプリの MCP サーバー・プロンプト・Skills を一つのパネルで双方向同期、ディープリンク取り込み。',
        },
        {
          title: '使用量とコスト管理',
          desc: '支出・リクエスト・トークンをトレンドグラフ、詳細ログ、モデル別カスタム価格で把握。',
        },
        {
          title: 'トレイから即切り替え',
          desc: 'システムトレイのメニューからプロバイダーを即座に切り替え。アプリを開く必要はありません。',
        },
        {
          title: 'クラウド同期',
          desc: 'Dropbox・OneDrive・iCloud・WebDAV でデバイス間同期。SQLite のアトミック書き込みで保護。',
        },
      ],
    },
    screenshots: {
      heading: '実際の画面',
      subheading: 'どのプラットフォームでもクリーンなネイティブ UI。',
      tabMain: 'メイン画面',
      tabAdd: 'プロバイダー追加',
    },
    partners: { heading: '使い慣れたプロバイダーに対応' },
    finalCta: {
      heading: 'AI コーディング環境をシンプルにしませんか？',
      subheading: '無料・オープンソース。Windows、macOS、Linux に対応。',
      button: 'Olenro をダウンロード',
    },
    footer: {
      tagline: 'AI コーディング CLI ツールのオールインワン管理ツール。',
      product: '製品',
      resources: 'リソース',
      license: 'MIT ライセンス',
      rights: 'Olenro. Tauri 2 で構築。',
      officialNote: '唯一の公式サイトは olenro.com です',
    },
    download: {
      title: 'Olenro をダウンロード',
      subtitle: '無料・オープンソース。プラットフォームを選択してください。',
      recommendedForYou: 'お使いのシステムへのおすすめ',
      latestVersion: '最新バージョン',
      published: 'リリース日',
      recommended: 'おすすめ',
      packageManagers: 'パッケージマネージャーでインストール',
      copy: 'コピー',
      copied: 'コピー済み',
      loading: '最新リリースを取得中…',
      error: 'GitHub からリリースを読み込めませんでした。',
      retry: '再試行',
      viewAllReleases: 'GitHub ですべてのリリースを見る',
      allPlatforms: 'すべてのプラットフォーム',
    },
    changelog: {
      title: '変更履歴',
      subtitle: '各リリースの主な変更点。',
      viewOnGithub: 'GitHub で完全な変更履歴を見る',
    },
    docs: {
      fallbackNotice: 'このページはまだお使いの言語に対応していないため、英語版を表示しています。',
    },
    platformNames,
  },

  de: {
    nav: { docs: 'Doku', download: 'Download', changelog: 'Änderungen' },
    hero: {
      badge: 'Open Source · Tauri 2 · Windows / macOS / Linux',
      title: 'Eine App.',
      titleAccent: 'Jede AI-CLI.',
      subtitle:
        'Olenro ist eine Desktop-App, die Provider-Wechsel, MCP & Skills, Proxy-Failover und Kostenverfolgung für Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw und mehr vereint — ohne JSON oder TOML von Hand zu bearbeiten.',
      ctaDownload: 'Herunterladen',
      ctaGithub: 'Auf GitHub ansehen',
      ctaDocs: 'Doku lesen',
    },
    apps: {
      heading: 'Eine Oberfläche für jede AI-Coding-CLI',
      subheading: 'Eigene Voreinstellungen und Konfigurationsverwaltung für jedes Tool.',
    },
    features: {
      heading: 'Alles für die Verwaltung von AI-Coding-Tools',
      subheading: 'Schluss mit manuellem Bearbeiten von Konfigurationsdateien.',
      items: [
        {
          title: 'Provider-Verwaltung',
          desc: '50+ Voreinstellungen für 5 CLI-Tools. Import per Klick, sofortiger Wechsel, Drag-and-drop, Import/Export.',
        },
        {
          title: 'Proxy & Failover',
          desc: 'Lokaler Proxy mit Hot-Switching, Formatkonvertierung, Auto-Failover, Circuit Breaker und Health-Monitoring.',
        },
        {
          title: 'MCP, Prompts & Skills',
          desc: 'Ein Panel für MCP-Server, Prompts und Skills über Apps hinweg — bidirektionale Sync und Deep-Link-Import.',
        },
        {
          title: 'Nutzung & Kosten',
          desc: 'Ausgaben, Anfragen und Tokens mit Trend-Charts, Logs und eigenen Modellpreisen verfolgen.',
        },
        {
          title: 'Schnellwechsel im Tray',
          desc: 'Provider direkt aus dem Tray-Menü wechseln — ohne die App zu öffnen.',
        },
        {
          title: 'Cloud-Sync',
          desc: 'Provider-Daten über Dropbox, OneDrive, iCloud oder WebDAV synchronisieren, mit atomaren SQLite-Schreibvorgängen.',
        },
      ],
    },
    screenshots: {
      heading: 'In Aktion',
      subheading: 'Eine saubere, native Oberfläche auf jeder Plattform.',
      tabMain: 'Hauptoberfläche',
      tabAdd: 'Provider hinzufügen',
    },
    partners: { heading: 'Kompatibel mit deinen Providern' },
    finalCta: {
      heading: 'Bereit, dein AI-Coding-Setup zu vereinfachen?',
      subheading: 'Kostenlos und Open Source. Für Windows, macOS und Linux.',
      button: 'Olenro herunterladen',
    },
    footer: {
      tagline: 'Der All-in-One-Manager für AI-Coding-CLI-Tools.',
      product: 'Produkt',
      resources: 'Ressourcen',
      license: 'MIT-Lizenz',
      rights: 'Olenro. Mit Tauri 2 gebaut.',
      officialNote: 'Die einzige offizielle Website ist olenro.com',
    },
    download: {
      title: 'Olenro herunterladen',
      subtitle: 'Kostenlos und Open Source. Wähle deine Plattform.',
      recommendedForYou: 'Empfohlen für dein System',
      latestVersion: 'Neueste Version',
      published: 'Veröffentlicht',
      recommended: 'Empfohlen',
      packageManagers: 'Oder per Paketmanager installieren',
      copy: 'Kopieren',
      copied: 'Kopiert',
      loading: 'Neueste Version wird geladen…',
      error: 'Releases konnten nicht von GitHub geladen werden.',
      retry: 'Erneut versuchen',
      viewAllReleases: 'Alle Releases auf GitHub ansehen',
      allPlatforms: 'Alle Plattformen',
    },
    changelog: {
      title: 'Änderungsprotokoll',
      subtitle: 'Wichtige Änderungen je Release.',
      viewOnGithub: 'Vollständiges Protokoll auf GitHub',
    },
    docs: {
      fallbackNotice:
        'Diese Seite ist noch nicht in deiner Sprache verfügbar — es wird die englische Version angezeigt.',
    },
    platformNames,
  },
};

export function getDict(locale: string): Dict {
  return dictionaries[(locale as Locale)] ?? dictionaries.en;
}

/** The supported CLI tools shown on the landing page. */
export const SUPPORTED_APPS = [
  'Claude Code',
  'Codex',
  'Gemini CLI',
  'OpenCode',
  'OpenClaw',
  'Hermes',
] as const;

import { withBasePath } from '@/lib/site-config';

/**
 * Map each supported CLI tool to the synced brand asset under /tools, plus a
 * flag for the tools whose logo is dark-on-light and needs a dark-mode invert
 * to read correctly on the near-black hero (matches the desktop app's
 * `dark:brightness-0 dark:invert` treatment for Codex/OpenCode).
 */
export const TOOL_LOGO: Record<
  (typeof SUPPORTED_APPS)[number],
  { src: string; invertInDark: boolean }
> = {
  'Claude Code': { src: withBasePath('/tools/claude.svg'), invertInDark: false },
  Codex: { src: withBasePath('/tools/codex.svg'), invertInDark: true },
  'Gemini CLI': { src: withBasePath('/tools/gemini.svg'), invertInDark: false },
  OpenCode: { src: withBasePath('/tools/opencode.svg'), invertInDark: true },
  OpenClaw: { src: withBasePath('/tools/openclaw.svg'), invertInDark: false },
  Hermes: { src: withBasePath('/tools/hermes.png'), invertInDark: false },
};
