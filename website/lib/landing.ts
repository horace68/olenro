import type { Locale } from '@/lib/i18n';

export interface NamedDesc {
  name: string;
  desc: string;
}
export interface TitleDesc {
  title: string;
  desc: string;
}

export interface LandingDict {
  trustedBy: {
    heading: string;
    starsLabel: string;
    metrics: { value: string; label: string }[];
  };
  aiPowered: {
    pre: string;
    gradient: string;
    sub: string;
  };
  tools: {
    heading: string;
    sub: string;
    items: NamedDesc[];
  };
  altFeatures: {
    items: { eyebrow: string; title: string; desc: string; points: string[] }[];
  };
  dashboard: {
    eyebrow: string;
    title: string;
    desc: string;
    points: string[];
  };
  integrate: {
    heading: string;
    sub: string;
    cta: string;
  };
  valueCards: {
    heading: string;
    sub: string;
    items: TitleDesc[];
  };
  steps: {
    heading: string;
    sub: string;
    items: TitleDesc[];
  };
  faq: {
    heading: string;
    sub: string;
    items: { q: string; a: string }[];
  };
}

const TOOL_NAMES = [
  'Claude Code',
  'Codex',
  'Gemini CLI',
  'OpenCode',
  'OpenClaw',
  'Hermes',
];

export const landingDictionaries: Record<Locale, LandingDict> = {
  en: {
    trustedBy: {
      heading: 'Built for developers who live in the terminal',
      starsLabel: 'GitHub stars',
      metrics: [
        { value: '6', label: 'CLI tools supported' },
        { value: '50+', label: 'provider presets' },
        { value: '100%', label: 'local & open source' },
      ],
    },
    aiPowered: {
      pre: 'One App.',
      gradient: 'Every AI CLI.',
      sub: 'A single control center for the AI coding tools you already use.',
    },
    tools: {
      heading: 'One interface for every AI coding CLI',
      sub: 'Dedicated presets and configuration management for each supported tool.',
      items: [
        { name: TOOL_NAMES[0], desc: 'Hot-switch providers without restarting. Provider presets, shared config snippets, and Local Routing support.' },
        { name: TOOL_NAMES[1], desc: 'Switch between multiple ChatGPT Plus / Team accounts and third-party providers with OAuth reuse.' },
        { name: TOOL_NAMES[2], desc: 'Manage Gemini CLI providers and models from one place, no manual TOML edits.' },
        { name: TOOL_NAMES[3], desc: 'Universal providers sync one config across OpenCode and other compatible tools.' },
        { name: TOOL_NAMES[4], desc: 'Edit workspace files (AGENTS.md, SOUL.md) and manage providers with Markdown preview.' },
        { name: TOOL_NAMES[5], desc: 'Bring the same unified provider and MCP management to the Hermes agent.' },
      ],
    },
    altFeatures: {
      items: [
        {
          eyebrow: 'Switch',
          title: 'Instant, one-click switching',
          desc: 'Change API providers from the app or the system tray in a single click — Claude Code hot-switches without a restart.',
          points: ['System-tray quick switch', 'Drag-and-drop sorting', 'Per-app provider control'],
        },
        {
          eyebrow: 'No-code',
          title: 'No more hand-editing JSON or TOML',
          desc: '50+ provider presets and a visual editor replace fragile config files. Atomic SQLite writes protect you from corruption.',
          points: ['50+ built-in presets', 'Shared config snippets', 'Import / export & Deep Link'],
        },
        {
          eyebrow: 'Reliability',
          title: 'Local proxy with auto-failover',
          desc: 'A local proxy adds format conversion, automatic failover, a circuit breaker and provider health monitoring.',
          points: ['Auto-failover & circuit breaker', 'Provider health monitoring', 'App-level takeover'],
        },
      ],
    },
    dashboard: {
      eyebrow: 'Insights',
      title: 'Track usage, control cost, sync everywhere',
      desc: 'See spending, requests and tokens across every provider, with trend charts, detailed logs and custom per-model pricing — then sync it all across devices.',
      points: ['Cross-provider usage dashboard', 'Custom per-model pricing', 'Cloud sync via Dropbox / OneDrive / iCloud / WebDAV'],
    },
    integrate: {
      heading: 'Works with the providers you already use',
      sub: '50+ built-in presets — AWS Bedrock, NVIDIA NIM, community relays and more.',
      cta: 'Browse the docs',
    },
    valueCards: {
      heading: 'Why developers choose Olenro',
      sub: 'Designed to stay out of your way while keeping your configs safe.',
      items: [
        { title: 'Minimal intrusion', desc: 'Uninstall anytime — your CLI tools keep working with their last active config.' },
        { title: 'Local-first & open source', desc: 'Everything runs on your machine, backed by a local SQLite database. MIT licensed.' },
        { title: 'Cross-platform', desc: 'A native Tauri 2 app for Windows, macOS and Linux, code-signed and notarized on macOS.' },
        { title: 'Corruption-safe', desc: 'Atomic writes and automatic rotating backups protect your configurations.' },
      ],
    },
    steps: {
      heading: 'Get started in three simple steps',
      sub: 'From download to your first switch in minutes.',
      items: [
        { title: 'Download & install', desc: 'Grab the signed app for Windows, macOS or Linux from the download page.' },
        { title: 'Import a provider', desc: 'Pick from 50+ presets or paste your key — no config files to edit.' },
        { title: 'Switch instantly', desc: 'Flip between providers from the app or tray, across all your CLI tools.' },
      ],
    },
    faq: {
      heading: 'Frequently asked questions',
      sub: 'Everything you need to know before you start.',
      items: [
        { q: 'Which AI CLI tools does Olenro support?', a: 'Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw and Hermes — each with dedicated provider presets and configuration management.' },
        { q: 'Do I need to restart the terminal after switching?', a: 'For most tools, yes. The exception is Claude Code, which supports hot-switching of provider data without a restart.' },
        { q: 'Is Olenro free and open source?', a: 'Yes. Olenro is open source under the MIT License and is free to use. It is based on CC Switch.' },
        { q: 'Will my CLI tools still work if I uninstall Olenro?', a: 'Yes. Olenro follows a minimal-intrusion design — even after uninstalling, your CLI tools keep working with their last active configuration.' },
        { q: 'Where is my data stored?', a: 'Locally, in a SQLite database under ~/.olenro, with automatic rotating backups. You can optionally sync via Dropbox, OneDrive, iCloud or WebDAV.' },
      ],
    },
  },

  zh: {
    trustedBy: {
      heading: '为长在终端里的开发者打造',
      starsLabel: 'GitHub Star',
      metrics: [
        { value: '6', label: '个支持的 CLI 工具' },
        { value: '50+', label: '内置供应商预设' },
        { value: '100%', label: '本地 · 开源' },
      ],
    },
    aiPowered: {
      pre: '一个应用，',
      gradient: '管好所有 AI CLI。',
      sub: '你已经在用的 AI 编程工具，一个控制中心全部搞定。',
    },
    tools: {
      heading: '一个界面，管理所有 AI 编程 CLI',
      sub: '为每个支持的工具提供专属预设与配置管理。',
      items: [
        { name: TOOL_NAMES[0], desc: '无需重启即可热切换供应商，支持预设、共享配置片段与本地路由。' },
        { name: TOOL_NAMES[1], desc: '在多个 ChatGPT Plus / Team 账号与第三方供应商间切换，复用 OAuth。' },
        { name: TOOL_NAMES[2], desc: '一个地方管理 Gemini CLI 的供应商与模型，无需手改 TOML。' },
        { name: TOOL_NAMES[3], desc: '通用供应商一份配置同步到 OpenCode 等兼容工具。' },
        { name: TOOL_NAMES[4], desc: '编辑工作区文件（AGENTS.md、SOUL.md）并管理供应商，带 Markdown 预览。' },
        { name: TOOL_NAMES[5], desc: '把同样统一的供应商与 MCP 管理带给 Hermes 智能体。' },
      ],
    },
    altFeatures: {
      items: [
        {
          eyebrow: '切换',
          title: '即时一键切换',
          desc: '从应用或系统托盘一键切换 API 供应商 —— Claude Code 无需重启即可热切换。',
          points: ['托盘快速切换', '拖拽排序', '按应用独立控制供应商'],
        },
        {
          eyebrow: '免改配置',
          title: '告别手动改 JSON / TOML',
          desc: '50+ 供应商预设与可视化编辑器取代脆弱的配置文件，SQLite 原子写入防止损坏。',
          points: ['50+ 内置预设', '共享配置片段', '导入导出与 Deep Link'],
        },
        {
          eyebrow: '可靠',
          title: '本地代理 + 自动故障转移',
          desc: '本地代理提供格式转换、自动故障转移、熔断器与供应商健康监控。',
          points: ['自动故障转移与熔断', '供应商健康监控', '应用级接管'],
        },
      ],
    },
    dashboard: {
      eyebrow: '洞察',
      title: '追踪用量、控制成本、随处同步',
      desc: '跨供应商查看支出、请求与 Token，提供趋势图表、详细日志与自定义模型定价，并在多设备间同步。',
      points: ['跨供应商用量面板', '自定义模型定价', '通过 Dropbox / OneDrive / iCloud / WebDAV 云同步'],
    },
    integrate: {
      heading: '兼容你正在使用的供应商',
      sub: '50+ 内置预设 —— AWS Bedrock、NVIDIA NIM、社区中转等。',
      cta: '查看文档',
    },
    valueCards: {
      heading: '为什么选 Olenro',
      sub: '在不打扰你的同时，守护你的配置安全。',
      items: [
        { title: '最小侵入', desc: '随时卸载 —— 你的 CLI 工具仍以上次激活的配置正常运行。' },
        { title: '本地优先 · 开源', desc: '一切在本机运行，由本地 SQLite 数据库支撑，MIT 许可证。' },
        { title: '跨平台', desc: '基于 Tauri 2 的原生应用，支持 Windows/macOS/Linux，macOS 已签名公证。' },
        { title: '防损坏', desc: '原子写入与自动轮换备份保护你的配置。' },
      ],
    },
    steps: {
      heading: '三步即可上手',
      sub: '从下载到首次切换，只需几分钟。',
      items: [
        { title: '下载安装', desc: '在下载页获取已签名的 Windows、macOS 或 Linux 应用。' },
        { title: '导入供应商', desc: '从 50+ 预设中挑选或粘贴你的 Key —— 无需编辑配置文件。' },
        { title: '即时切换', desc: '从应用或托盘在各 CLI 工具间随意切换供应商。' },
      ],
    },
    faq: {
      heading: '常见问题',
      sub: '开始之前你需要了解的一切。',
      items: [
        { q: 'Olenro 支持哪些 AI CLI 工具？', a: 'Claude Code、Codex、Gemini CLI、OpenCode、OpenClaw 和 Hermes，每个都有专属的供应商预设与配置管理。' },
        { q: '切换供应商后需要重启终端吗？', a: '大多数工具需要。例外是 Claude Code，它支持供应商数据热切换，无需重启。' },
        { q: 'Olenro 是免费开源的吗？', a: '是的。Olenro 基于 MIT 许可证开源、免费使用，基于 CC Switch 构建。' },
        { q: '卸载 Olenro 后我的 CLI 工具还能用吗？', a: '能。Olenro 遵循最小侵入设计 —— 即使卸载，你的 CLI 工具仍以上次激活的配置正常工作。' },
        { q: '我的数据存在哪里？', a: '存在本地 ~/.olenro 下的 SQLite 数据库，带自动轮换备份。可选通过 Dropbox、OneDrive、iCloud 或 WebDAV 同步。' },
      ],
    },
  },

  ja: {
    trustedBy: {
      heading: 'ターミナルで生きる開発者のために',
      starsLabel: 'GitHub スター',
      metrics: [
        { value: '6', label: '対応 CLI ツール' },
        { value: '50+', label: 'プロバイダープリセット' },
        { value: '100%', label: 'ローカル・オープンソース' },
      ],
    },
    aiPowered: {
      pre: '一つのアプリで、',
      gradient: 'すべての AI CLI を。',
      sub: 'すでに使っている AI コーディングツールを、一つの管理画面で。',
    },
    tools: {
      heading: 'すべての AI コーディング CLI を一つの画面で',
      sub: '対応ツールごとに専用プリセットと設定管理を提供します。',
      items: [
        { name: TOOL_NAMES[0], desc: '再起動なしでプロバイダーをホット切り替え。プリセット、共有設定、ローカルルーティングに対応。' },
        { name: TOOL_NAMES[1], desc: '複数の ChatGPT Plus / Team アカウントや第三者プロバイダーを OAuth 再利用で切り替え。' },
        { name: TOOL_NAMES[2], desc: 'Gemini CLI のプロバイダーとモデルを一元管理、TOML の手動編集は不要。' },
        { name: TOOL_NAMES[3], desc: 'ユニバーサルプロバイダーで一つの設定を OpenCode 等に同期。' },
        { name: TOOL_NAMES[4], desc: 'ワークスペースファイル（AGENTS.md、SOUL.md）を編集し、Markdown プレビュー付きで管理。' },
        { name: TOOL_NAMES[5], desc: '同じ統合プロバイダー・MCP 管理を Hermes エージェントにも。' },
      ],
    },
    altFeatures: {
      items: [
        {
          eyebrow: '切り替え',
          title: '即時ワンクリック切り替え',
          desc: 'アプリやシステムトレイから API プロバイダーをワンクリックで変更。Claude Code は再起動なしでホット切り替え。',
          points: ['トレイから即切り替え', 'ドラッグ並べ替え', 'アプリごとのプロバイダー制御'],
        },
        {
          eyebrow: 'ノーコード',
          title: 'JSON / TOML の手動編集はもう不要',
          desc: '50+ のプリセットとビジュアルエディターが壊れやすい設定ファイルを置き換え。SQLite のアトミック書き込みで保護。',
          points: ['50+ の組み込みプリセット', '共有設定スニペット', 'インポート/エクスポートとディープリンク'],
        },
        {
          eyebrow: '信頼性',
          title: 'ローカルプロキシと自動フェイルオーバー',
          desc: 'ローカルプロキシがフォーマット変換、自動フェイルオーバー、サーキットブレーカー、ヘルス監視を提供。',
          points: ['自動フェイルオーバーとブレーカー', 'プロバイダーのヘルス監視', 'アプリ単位のテイクオーバー'],
        },
      ],
    },
    dashboard: {
      eyebrow: 'インサイト',
      title: '使用量を把握し、コストを管理し、どこでも同期',
      desc: 'プロバイダーを横断して支出・リクエスト・トークンを確認。トレンドグラフ、詳細ログ、モデル別カスタム価格に対応し、デバイス間で同期。',
      points: ['プロバイダー横断の使用量ダッシュボード', 'モデル別カスタム価格', 'Dropbox / OneDrive / iCloud / WebDAV で同期'],
    },
    integrate: {
      heading: '使い慣れたプロバイダーに対応',
      sub: '50+ の組み込みプリセット —— AWS Bedrock、NVIDIA NIM、コミュニティリレーなど。',
      cta: 'ドキュメントを見る',
    },
    valueCards: {
      heading: 'Olenro が選ばれる理由',
      sub: '邪魔をせず、設定を安全に保つ設計。',
      items: [
        { title: '最小限の介入', desc: 'いつでもアンインストール可能 —— CLI ツールは最後に有効だった設定で動き続けます。' },
        { title: 'ローカル優先・OSS', desc: 'すべてがローカルで動作し、SQLite データベースが支えます。MIT ライセンス。' },
        { title: 'クロスプラットフォーム', desc: 'Tauri 2 製ネイティブアプリ。Windows/macOS/Linux 対応、macOS は署名・公証済み。' },
        { title: '破損に強い', desc: 'アトミック書き込みと自動ローテーションバックアップが設定を保護。' },
      ],
    },
    steps: {
      heading: '3 ステップで開始',
      sub: 'ダウンロードから最初の切り替えまで数分。',
      items: [
        { title: 'ダウンロードしてインストール', desc: 'ダウンロードページから署名済みの Windows・macOS・Linux アプリを入手。' },
        { title: 'プロバイダーを取り込む', desc: '50+ プリセットから選ぶかキーを貼り付け —— 設定ファイル不要。' },
        { title: '即時に切り替え', desc: 'アプリやトレイから、すべての CLI ツールで切り替え。' },
      ],
    },
    faq: {
      heading: 'よくある質問',
      sub: '始める前に知っておきたいこと。',
      items: [
        { q: 'Olenro はどの AI CLI ツールに対応していますか？', a: 'Claude Code、Codex、Gemini CLI、OpenCode、OpenClaw、Hermes。それぞれ専用のプリセットと設定管理があります。' },
        { q: '切り替え後にターミナルの再起動は必要ですか？', a: 'ほとんどのツールでは必要です。例外は Claude Code で、再起動なしのホット切り替えに対応します。' },
        { q: 'Olenro は無料・オープンソースですか？', a: 'はい。MIT ライセンスのオープンソースで無料です。CC Switch をベースにしています。' },
        { q: 'アンインストールしても CLI ツールは動きますか？', a: 'はい。最小介入設計のため、アンインストール後も最後の有効設定で動作します。' },
        { q: 'データはどこに保存されますか？', a: '~/.olenro 配下のローカル SQLite に保存され、自動バックアップされます。Dropbox/OneDrive/iCloud/WebDAV で同期も可能です。' },
      ],
    },
  },

  de: {
    trustedBy: {
      heading: 'Gebaut für Entwickler, die im Terminal leben',
      starsLabel: 'GitHub-Sterne',
      metrics: [
        { value: '6', label: 'unterstützte CLI-Tools' },
        { value: '50+', label: 'Provider-Voreinstellungen' },
        { value: '100%', label: 'lokal & Open Source' },
      ],
    },
    aiPowered: {
      pre: 'Eine App.',
      gradient: 'Jede AI-CLI.',
      sub: 'Eine Steuerzentrale für die AI-Coding-Tools, die du bereits nutzt.',
    },
    tools: {
      heading: 'Eine Oberfläche für jede AI-Coding-CLI',
      sub: 'Eigene Voreinstellungen und Konfigurationsverwaltung für jedes Tool.',
      items: [
        { name: TOOL_NAMES[0], desc: 'Provider ohne Neustart umschalten. Presets, geteilte Konfig-Snippets und Local Routing.' },
        { name: TOOL_NAMES[1], desc: 'Zwischen mehreren ChatGPT-Plus-/Team-Konten und Drittanbietern wechseln, mit OAuth-Wiederverwendung.' },
        { name: TOOL_NAMES[2], desc: 'Gemini-CLI-Provider und -Modelle zentral verwalten, ohne TOML von Hand zu bearbeiten.' },
        { name: TOOL_NAMES[3], desc: 'Universelle Provider synchronisieren eine Konfiguration mit OpenCode und Co.' },
        { name: TOOL_NAMES[4], desc: 'Workspace-Dateien (AGENTS.md, SOUL.md) bearbeiten und Provider mit Markdown-Vorschau verwalten.' },
        { name: TOOL_NAMES[5], desc: 'Dieselbe einheitliche Provider- und MCP-Verwaltung für den Hermes-Agenten.' },
      ],
    },
    altFeatures: {
      items: [
        {
          eyebrow: 'Wechseln',
          title: 'Sofortiger Wechsel per Klick',
          desc: 'API-Provider per Klick aus der App oder dem Tray wechseln — Claude Code wechselt ohne Neustart.',
          points: ['Schnellwechsel im Tray', 'Drag-and-drop-Sortierung', 'Provider pro App steuern'],
        },
        {
          eyebrow: 'No-Code',
          title: 'Kein manuelles Bearbeiten von JSON oder TOML',
          desc: '50+ Voreinstellungen und ein visueller Editor ersetzen fragile Konfigdateien. Atomare SQLite-Schreibvorgänge schützen davor.',
          points: ['50+ eingebaute Presets', 'Geteilte Konfig-Snippets', 'Import/Export & Deep Link'],
        },
        {
          eyebrow: 'Zuverlässig',
          title: 'Lokaler Proxy mit Auto-Failover',
          desc: 'Ein lokaler Proxy bietet Formatkonvertierung, automatisches Failover, Circuit Breaker und Health-Monitoring.',
          points: ['Auto-Failover & Circuit Breaker', 'Provider-Health-Monitoring', 'Übernahme auf App-Ebene'],
        },
      ],
    },
    dashboard: {
      eyebrow: 'Einblicke',
      title: 'Nutzung verfolgen, Kosten steuern, überall synchron',
      desc: 'Ausgaben, Anfragen und Tokens über alle Provider hinweg sehen — mit Trend-Charts, Logs und eigenen Modellpreisen, geräteübergreifend synchronisiert.',
      points: ['Provider-übergreifendes Dashboard', 'Eigene Modellpreise', 'Cloud-Sync via Dropbox / OneDrive / iCloud / WebDAV'],
    },
    integrate: {
      heading: 'Kompatibel mit deinen Providern',
      sub: '50+ eingebaute Presets — AWS Bedrock, NVIDIA NIM, Community-Relays und mehr.',
      cta: 'Doku ansehen',
    },
    valueCards: {
      heading: 'Warum Entwickler Olenro wählen',
      sub: 'Hält sich zurück und schützt zugleich deine Konfigurationen.',
      items: [
        { title: 'Minimaler Eingriff', desc: 'Jederzeit deinstallierbar — deine CLI-Tools laufen mit der zuletzt aktiven Konfiguration weiter.' },
        { title: 'Local-first & Open Source', desc: 'Alles läuft lokal, gestützt auf eine SQLite-Datenbank. MIT-lizenziert.' },
        { title: 'Plattformübergreifend', desc: 'Native Tauri-2-App für Windows, macOS und Linux, auf macOS signiert und notarisiert.' },
        { title: 'Schutz vor Beschädigung', desc: 'Atomare Schreibvorgänge und automatische rotierende Backups schützen deine Konfiguration.' },
      ],
    },
    steps: {
      heading: 'In drei einfachen Schritten starten',
      sub: 'Vom Download bis zum ersten Wechsel in Minuten.',
      items: [
        { title: 'Herunterladen & installieren', desc: 'Hol dir die signierte App für Windows, macOS oder Linux von der Download-Seite.' },
        { title: 'Provider importieren', desc: 'Aus 50+ Presets wählen oder Key einfügen — keine Konfigdateien.' },
        { title: 'Sofort wechseln', desc: 'Provider aus App oder Tray wechseln, über alle CLI-Tools hinweg.' },
      ],
    },
    faq: {
      heading: 'Häufige Fragen',
      sub: 'Alles Wichtige, bevor du startest.',
      items: [
        { q: 'Welche AI-CLI-Tools unterstützt Olenro?', a: 'Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw und Hermes — jeweils mit eigenen Presets und Konfigurationsverwaltung.' },
        { q: 'Muss ich das Terminal nach dem Wechsel neu starten?', a: 'Bei den meisten Tools ja. Ausnahme ist Claude Code mit Hot-Switching ohne Neustart.' },
        { q: 'Ist Olenro kostenlos und Open Source?', a: 'Ja. Olenro ist unter der MIT-Lizenz Open Source und kostenlos. Es basiert auf CC Switch.' },
        { q: 'Funktionieren meine CLI-Tools nach der Deinstallation weiter?', a: 'Ja. Dank minimalem Eingriff laufen sie mit der zuletzt aktiven Konfiguration weiter.' },
        { q: 'Wo werden meine Daten gespeichert?', a: 'Lokal in einer SQLite-Datenbank unter ~/.olenro mit automatischen Backups. Optional Sync via Dropbox, OneDrive, iCloud oder WebDAV.' },
      ],
    },
  },
};

export function getLanding(locale: string): LandingDict {
  return landingDictionaries[(locale as Locale)] ?? landingDictionaries.en;
}
