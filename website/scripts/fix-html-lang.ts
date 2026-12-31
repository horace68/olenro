/**
 * Postbuild: rewrite `<html lang="en">` to the correct locale on every
 * statically-exported HTML file under `out/{zh,ja,de}/**`.
 *
 * Why this exists: with Next `output: 'export'` the root layout is shared
 * across every locale, so `<html lang>` is fixed to "en" at build time and a
 * client-side `useEffect` later patches it. That patch is invisible to search
 * engines and curl, which read the wrong language signal.
 *
 * This script runs after `next build` and is fast (string replace, no DOM
 * parsing) so it stays safe even as the export grows.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'out');
const LOCALES = ['zh', 'ja', 'de'] as const;

function walk(dir: string, hits: string[] = []): string[] {
  if (!fs.existsSync(dir)) return hits;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, hits);
    else if (entry.isFile() && entry.name.endsWith('.html')) hits.push(full);
  }
  return hits;
}

function rewrite(file: string, lang: string): boolean {
  const original = fs.readFileSync(file, 'utf8');
  // Only touch the document <html> open tag — never any inline HTML/MDX
  // examples in the body.
  const next = original.replace(
    /^<!DOCTYPE html><html lang="en"/i,
    `<!DOCTYPE html><html lang="${lang}"`,
  );
  if (next === original) return false;
  fs.writeFileSync(file, next, 'utf8');
  return true;
}

let total = 0;
for (const lang of LOCALES) {
  const dir = path.join(OUT, lang);
  const files = walk(dir);
  let changed = 0;
  for (const file of files) if (rewrite(file, lang)) changed++;
  console.log(`[fix-html-lang] ${lang}: rewrote ${changed}/${files.length} files`);
  total += changed;
}
console.log(`[fix-html-lang] done — ${total} files updated`);
