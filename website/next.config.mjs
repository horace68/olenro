import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();
const siteRoot = path.dirname(fileURLToPath(import.meta.url));

function normalizeBasePath(raw) {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/** @type {import('next').NextConfig} */
const config = {
  // Pure static export -> deployed to Cloudflare Pages or GitHub Pages.
  output: 'export',
  ...(basePath ? { basePath } : {}),
  // Pin Turbopack's root to `website/` so it resolves packages from
  // `website/node_modules` rather than the parent Tauri repo's lockfile.
  turbopack: {
    root: siteRoot,
  },
  // Static export cannot use the Next.js image optimizer.
  images: { unoptimized: true },
  reactStrictMode: true,
  // Static hosts (Cloudflare Pages / GitHub Pages) serve trailing-slash directories cleanly.
  trailingSlash: true,
};

export default withMDX(config);
