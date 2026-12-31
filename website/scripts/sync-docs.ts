/**
 * sync-docs.ts — pull the user manual + brand assets from the main olenro repo
 * into this website, transforming them into Fumadocs-ready content.
 *
 * Source of truth: the main repo's docs/user-manual/{en,zh,ja}.
 * This script is the only thing that writes into content/docs and the synced
 * folders of public/. Run via `pnpm sync-docs` (also a pre(dev|build) hook).
 *
 * Env: OLENRO_REPO — path to the main repo (default: `..`, the monorepo root).
 */
import { existsSync, statSync } from 'node:fs';
import {
  cp,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';

const SITE_ROOT = path.resolve(__dirname, '..');
const REPO = path.resolve(SITE_ROOT, process.env.OLENRO_REPO ?? '..');

const MANUAL_DIR = path.join(REPO, 'docs/user-manual');
const ASSETS_DIR = path.join(MANUAL_DIR, 'assets');

const CONTENT_DOCS = path.join(SITE_ROOT, 'content/docs');
const PUBLIC = path.join(SITE_ROOT, 'public');
const PUBLIC_DOC_ASSETS = path.join(PUBLIC, 'docs-assets');

// Languages that have real docs in the repo.
const SOURCE_LANGS = ['en', 'zh', 'ja'] as const;
// German has no docs yet — mirror English so /de/docs works (UI shows a notice).
const DE_FALLBACK_FROM = 'en';

type SectionSlug = 'getting-started' | 'providers' | 'extensions' | 'proxy' | 'faq';

const SECTION_TITLES: Record<string, Record<string, string>> = {
  'getting-started': { en: 'Getting Started', zh: '快速开始', ja: 'はじめに', de: 'Getting Started' },
  providers: { en: 'Providers', zh: '供应商', ja: 'プロバイダー', de: 'Providers' },
  extensions: { en: 'Extensions', zh: '扩展', ja: '拡張機能', de: 'Extensions' },
  proxy: { en: 'Proxy', zh: '代理', ja: 'プロキシ', de: 'Proxy' },
  faq: { en: 'FAQ', zh: '常见问题', ja: 'よくある質問', de: 'FAQ' },
};

/** Strip a leading numeric prefix: "1-getting-started" / "1.1-introduction" -> slug. */
function stripPrefix(name: string): string {
  return name.replace(/^\d+(\.\d+)?[-.]/, '');
}

/** Natural sort by the numeric prefix (1.1 < 1.2 < 1.10). */
function byNumericPrefix(a: string, b: string): number {
  const num = (s: string) => {
    const m = s.match(/^(\d+)(?:\.(\d+))?/);
    return m ? Number(m[1]) * 1000 + (m[2] ? Number(m[2]) : 0) : 9999;
  };
  return num(a) - num(b);
}

/** Extract the first H1 as the title and return the body without it. */
function extractTitle(md: string, fallback: string): { title: string; body: string } {
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^#\s+(.+?)\s*$/);
    if (m) {
      lines.splice(i, 1);
      // also drop an immediately following blank line
      if (lines[i] !== undefined && lines[i].trim() === '') lines.splice(i, 1);
      return { title: m[1].replace(/^[\d.]+\s*/, '').trim() || fallback, body: lines.join('\n') };
    }
  }
  return { title: fallback, body: md };
}

/** Rewrite manual image references to the public /docs-assets path (resolved by Fumadocs remarkImage). */
function rewriteAssetPaths(md: string): string {
  return md
    .replace(/\]\((?:\.\.\/)*assets\//g, '](/docs-assets/')
    .replace(/src="(?:\.\.\/)*assets\//g, 'src="/docs-assets/');
}

/**
 * Rewrite internal links between manual pages. The repo uses numbered paths
 * ending in `.md` (e.g. `./1-getting-started/1.1-introduction.md`); the synced
 * tree strips number prefixes and drops the extension, so links must follow.
 */
function rewriteDocLinks(md: string): string {
  return md.replace(/\]\((\.[^)]*?\.md)(#[^)]*)?\)/g, (_m, target: string, hash = '') => {
    const segments = target.split('/').map((seg) => {
      if (seg === '.' || seg === '..' || seg === '') return seg;
      return stripPrefix(seg).replace(/\.md$/i, '');
    });
    return `](${segments.join('/')}${hash})`;
  });
}

function escapeFrontmatter(value: string): string {
  return value.replace(/"/g, '\\"');
}

async function processFile(srcPath: string, fallbackTitle: string): Promise<string> {
  const raw = await readFile(srcPath, 'utf8');
  const { title, body } = extractTitle(raw, fallbackTitle);
  const cleaned = rewriteDocLinks(rewriteAssetPaths(body)).replace(/^\s+/, '');
  return `---\ntitle: "${escapeFrontmatter(title)}"\n---\n\n${cleaned}\n`;
}

async function syncLang(lang: string, sourceLang: string): Promise<void> {
  const srcRoot = path.join(MANUAL_DIR, sourceLang);
  const outRoot = path.join(CONTENT_DOCS, lang);
  await rm(outRoot, { recursive: true, force: true });
  await mkdir(outRoot, { recursive: true });

  const entries = await readdir(srcRoot, { withFileTypes: true });

  // Root index from README.md
  const rootPages: string[] = [];
  const readme = entries.find((e) => e.isFile() && /^readme\.md$/i.test(e.name));
  if (readme) {
    const out = await processFile(path.join(srcRoot, readme.name), 'Olenro');
    await writeFile(path.join(outRoot, 'index.md'), out, 'utf8');
    rootPages.push('index');
  }

  // Section folders
  const folders = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort(byNumericPrefix);

  for (const folder of folders) {
    const sectionSlug = stripPrefix(folder) as SectionSlug;
    const outFolder = path.join(outRoot, sectionSlug);
    await mkdir(outFolder, { recursive: true });

    const files = (await readdir(path.join(srcRoot, folder)))
      .filter((f) => /\.md$/i.test(f) && !/^readme\.md$/i.test(f))
      .sort(byNumericPrefix);

    const pages: string[] = [];
    for (const file of files) {
      const slug = stripPrefix(file).replace(/\.md$/i, '');
      const out = await processFile(path.join(srcRoot, folder, file), slug);
      await writeFile(path.join(outFolder, `${slug}.md`), out, 'utf8');
      pages.push(slug);
    }

    const sectionTitle =
      SECTION_TITLES[sectionSlug]?.[lang] ??
      SECTION_TITLES[sectionSlug]?.en ??
      sectionSlug;
    await writeFile(
      path.join(outFolder, 'meta.json'),
      JSON.stringify({ title: sectionTitle, pages }, null, 2),
      'utf8',
    );
    rootPages.push(sectionSlug);
  }

  await writeFile(
    path.join(outRoot, 'meta.json'),
    JSON.stringify({ title: 'Olenro', root: true, pages: rootPages }, null, 2),
    'utf8',
  );

  console.log(`  ✓ ${lang} (${rootPages.length} entries)`);
}

/**
 * Copy `from` to `to` when `to` is missing or older than `from`, so updates to
 * screenshots, partner logos, or icons in the parent repo flow into builds.
 */
async function copyIfMissing(from: string, to: string): Promise<boolean> {
  if (!existsSync(from)) return false;
  if (existsSync(to) && statSync(to).mtimeMs >= statSync(from).mtimeMs) {
    return false;
  }
  await mkdir(path.dirname(to), { recursive: true });
  await cp(from, to);
  return true;
}

async function copyAssets(): Promise<void> {
  // Doc images — per-file; existing local files are not overwritten.
  if (existsSync(ASSETS_DIR)) {
    const entries = await readdir(ASSETS_DIR);
    let n = 0;
    for (const entry of entries) {
      if (await copyIfMissing(path.join(ASSETS_DIR, entry), path.join(PUBLIC_DOC_ASSETS, entry))) n += 1;
    }
    if (n > 0) console.log(`  ✓ doc assets → public/docs-assets (${n} new)`);
  }

  // Brand logo
  if (await copyIfMissing(path.join(REPO, 'assets/brand/olenro-logo.svg'), path.join(PUBLIC, 'olenro-logo.svg'))) {
    console.log('  ✓ logo → public/olenro-logo.svg');
  }

  // Screenshots — one-time fill. Local files are never overwritten.
  const shots = path.join(REPO, 'assets/screenshots');
  if (existsSync(shots)) {
    const entries = await readdir(shots);
    let n = 0;
    for (const entry of entries) {
      if (await copyIfMissing(path.join(shots, entry), path.join(PUBLIC, 'screenshots', entry))) n += 1;
    }
    if (n > 0) console.log(`  ✓ screenshots → public/screenshots (${n} new)`);
  }

  // Partner logos — one-time fill.
  const partners = path.join(REPO, 'assets/partners/logos');
  if (existsSync(partners)) {
    const entries = await readdir(partners);
    let n = 0;
    for (const entry of entries) {
      if (await copyIfMissing(path.join(partners, entry), path.join(PUBLIC, 'partners', entry))) n += 1;
    }
    if (n > 0) console.log(`  ✓ partner logos → public/partners (${n} new)`);
  }

  // CLI tool brand icons — one-time fill. Each entry is the source path
  // relative to the main repo's icon dir; missing sources are skipped.
  const TOOL_ICONS: Array<{ src: string; dest: string }> = [
    { src: 'src/icons/extracted/claude.svg', dest: 'claude.svg' },
    { src: 'src/icons/extracted/openai.svg', dest: 'codex.svg' },
    { src: 'src/icons/extracted/gemini.svg', dest: 'gemini.svg' },
    { src: 'src/icons/extracted/opencode-logo-light.svg', dest: 'opencode.svg' },
    { src: 'src/icons/extracted/claw.svg', dest: 'openclaw.svg' },
    { src: 'src/icons/extracted/hermes.png', dest: 'hermes.png' },
  ];
  const toolsOut = path.join(PUBLIC, 'tools');
  let toolCount = 0;
  for (const { src, dest } of TOOL_ICONS) {
    if (await copyIfMissing(path.join(REPO, src), path.join(toolsOut, dest))) toolCount += 1;
  }
  if (toolCount > 0) console.log(`  ✓ CLI tool icons → public/tools (${toolCount} new)`);

  // Changelog (read at build time by the changelog page)
  const changelog = path.join(REPO, 'CHANGELOG.md');
  if (existsSync(changelog)) {
    await cp(changelog, path.join(SITE_ROOT, 'content/CHANGELOG.md'));
    console.log('  ✓ CHANGELOG.md → content/CHANGELOG.md');
  }
}

async function main(): Promise<void> {
  if (!existsSync(MANUAL_DIR)) {
    // The synced content is committed to the repo, so a build can proceed
    // without the main repo present (e.g. on Cloudflare Pages). Only skip.
    console.warn(
      `\n⚠ Main repo not found at: ${REPO} — skipping sync, using committed content.\n  Set OLENRO_REPO to refresh from the main repo.\n`,
    );
    return;
  }

  console.log(`\nSyncing docs from ${REPO}`);
  await mkdir(CONTENT_DOCS, { recursive: true });

  for (const lang of SOURCE_LANGS) {
    await syncLang(lang, lang);
  }
  await syncLang('de', DE_FALLBACK_FROM);

  await copyAssets();
  console.log('\nDone.\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
