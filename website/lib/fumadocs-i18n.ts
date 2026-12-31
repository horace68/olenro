import type { Translations } from 'fumadocs-ui/i18n';

/**
 * Fumadocs UI string translations per locale. English is the built-in default,
 * so only zh/ja/de are provided here (merged over the defaults).
 */
export const fumadocsTranslations: Record<string, Partial<Translations>> = {
  zh: {
    search: '搜索',
    searchNoResult: '没有结果',
    toc: '本页内容',
    tocNoHeadings: '本页没有标题',
    lastUpdate: '最后更新于',
    chooseLanguage: '选择语言',
    nextPage: '下一页',
    previousPage: '上一页',
    chooseTheme: '主题',
    editOnGithub: '在 GitHub 编辑',
  },
  ja: {
    search: '検索',
    searchNoResult: '結果がありません',
    toc: '目次',
    tocNoHeadings: '見出しがありません',
    lastUpdate: '最終更新',
    chooseLanguage: '言語を選択',
    nextPage: '次のページ',
    previousPage: '前のページ',
    chooseTheme: 'テーマ',
    editOnGithub: 'GitHub で編集',
  },
  de: {
    search: 'Suche',
    searchNoResult: 'Keine Ergebnisse',
    toc: 'Auf dieser Seite',
    tocNoHeadings: 'Keine Überschriften',
    lastUpdate: 'Zuletzt aktualisiert',
    chooseLanguage: 'Sprache wählen',
    nextPage: 'Nächste Seite',
    previousPage: 'Vorherige Seite',
    chooseTheme: 'Thema',
    editOnGithub: 'Auf GitHub bearbeiten',
  },
};
