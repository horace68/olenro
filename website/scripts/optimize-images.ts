/**
 * Image optimization for the static site. Runs once after `sync-docs` and
 * before `next build`, so the optimized variants are committable artifacts
 * the build then references.
 *
 * - Partner logos     → WebP at max 256×96 (display is ~112×48 @2x).
 * - Tool icons (PNG)  → WebP at 64×64; SVGs untouched.
 * - Screenshots       → AVIF + WebP at responsive widths (320, 640, 1080, full).
 *
 * Outputs live next to the originals (same basename, new extension) so the
 * existing `<picture>` / `srcset` wiring in the components can pick them up.
 * The script is idempotent: it skips a target file if its mtime is newer than
 * the source, so repeat builds don't re-encode unchanged assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');

interface JobResult { srcKB: number; outKB: number }

/** Skip work if the output is newer than the source. */
function isFresh(src: string, out: string): boolean {
  if (!fs.existsSync(out)) return false;
  return fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;
}

async function encodePartners(): Promise<void> {
  const dir = path.join(PUBLIC, 'partners');
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f));
  let total = 0;
  let totalIn = 0;
  for (const file of files) {
    const src = path.join(dir, file);
    const out = path.join(dir, file.replace(/\.[^.]+$/, '.webp'));
    if (isFresh(src, out)) continue;
    await sharp(src)
      .resize({ width: 256, height: 96, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(out);
    totalIn += fs.statSync(src).size;
    total += fs.statSync(out).size;
  }
  console.log(
    `[optimize-images] partners: ${files.length} files, ` +
      `${(totalIn / 1024).toFixed(0)} KiB → ${(total / 1024).toFixed(0)} KiB`,
  );
}

async function encodeTools(): Promise<void> {
  const dir = path.join(PUBLIC, 'tools');
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f));
  let total = 0;
  let totalIn = 0;
  for (const file of files) {
    const src = path.join(dir, file);
    const out = path.join(dir, file.replace(/\.[^.]+$/, '.webp'));
    if (isFresh(src, out)) continue;
    await sharp(src)
      .resize({ width: 96, height: 96, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 })
      .toFile(out);
    totalIn += fs.statSync(src).size;
    total += fs.statSync(out).size;
  }
  console.log(
    `[optimize-images] tools: ${files.length} files, ` +
      `${(totalIn / 1024).toFixed(0)} KiB → ${(total / 1024).toFixed(0)} KiB`,
  );
}

/**
 * Multi-width screenshots. The display is 100% column width, capped at ~900px
 * on the landing hero. We emit AVIF + WebP at 4 sizes; the components pass the
 * full set into a `<picture>`/`srcset`.
 */
const SHOT_WIDTHS = [480, 768, 1280, 1920] as const;

async function encodeScreenshot(src: string): Promise<JobResult | null> {
  const stem = src.replace(/\.[^.]+$/, '');
  const meta = await sharp(src).metadata();
  const maxWidth = meta.width ?? 1920;
  let in_ = fs.statSync(src).size;
  let out_ = 0;
  for (const w of SHOT_WIDTHS) {
    if (w > maxWidth) continue;
    const widthSuffix = `-${w}`;
    const avif = `${stem}${widthSuffix}.avif`;
    const webp = `${stem}${widthSuffix}.webp`;
    const stale = !isFresh(src, avif) || !isFresh(src, webp);
    if (!stale) {
      out_ += fs.statSync(avif).size + fs.statSync(webp).size;
      continue;
    }
    const pipeline = sharp(src).resize({ width: w, withoutEnlargement: true });
    await pipeline.clone().avif({ quality: 50, effort: 6 }).toFile(avif);
    await pipeline.clone().webp({ quality: 80, effort: 6 }).toFile(webp);
    out_ += fs.statSync(avif).size + fs.statSync(webp).size;
  }
  return { srcKB: in_ / 1024, outKB: out_ / 1024 };
}

async function encodeScreenshots(): Promise<void> {
  const dir = path.join(PUBLIC, 'screenshots');
  if (!fs.existsSync(dir)) return;
  // Skip already-derived variants when re-running.
  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.png$/i.test(f) && !/-\d{3,4}\./.test(f));
  let totalIn = 0;
  let totalOut = 0;
  for (const file of files) {
    const r = await encodeScreenshot(path.join(dir, file));
    if (r) {
      totalIn += r.srcKB;
      totalOut += r.outKB;
    }
  }
  console.log(
    `[optimize-images] screenshots: ${files.length} sources, ` +
      `${totalIn.toFixed(0)} KiB → ${totalOut.toFixed(0)} KiB (sum across widths)`,
  );
}

async function main(): Promise<void> {
  await encodePartners();
  await encodeTools();
  await encodeScreenshots();
  console.log('[optimize-images] done');
}

main().catch((err) => {
  console.error('[optimize-images] failed:', err);
  process.exit(1);
});
