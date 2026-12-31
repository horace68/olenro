// GitHub repository the desktop app is released from.
export const GITHUB_OWNER = 'horace68';
export const GITHUB_REPO = 'olenro';
export const GITHUB_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
export const RELEASES_URL = `${GITHUB_URL}/releases`;

export type Platform = 'macos' | 'windows' | 'linux';

export interface ReleaseAsset {
  name: string;
  url: string; // browser_download_url
  size: number;
  label: string; // human label e.g. "DMG (Apple Silicon + Intel)"
  recommended?: boolean;
}

export interface PlatformDownloads {
  platform: Platform;
  assets: ReleaseAsset[];
}

export interface ParsedRelease {
  version: string;
  publishedAt: string;
  htmlUrl: string;
  platforms: PlatformDownloads[];
}

interface RawAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

interface RawRelease {
  tag_name: string;
  name: string;
  published_at: string;
  html_url: string;
  assets: RawAsset[];
}

/**
 * Map a release asset filename to a platform + human label.
 * Naming convention comes from olenro/.github/workflows/release.yml:
 *   Olenro-${VERSION}-macOS.dmg / .zip
 *   Olenro-${VERSION}-Windows.msi / -Windows-Portable.zip
 *   Olenro-${VERSION}-Linux-x86_64.AppImage / .deb / .rpm  (and -arm64)
 */
export function classifyAsset(
  name: string,
): { platform: Platform; label: string; recommended: boolean } | null {
  const lower = name.toLowerCase();

  // Updater-only artifacts are not meant for manual download.
  if (lower.endsWith('.tar.gz') || lower.endsWith('.sig') || lower === 'latest.json') {
    return null;
  }

  if (lower.includes('macos')) {
    if (lower.endsWith('.dmg'))
      return { platform: 'macos', label: 'DMG · Universal (Apple Silicon + Intel)', recommended: true };
    if (lower.endsWith('.zip'))
      return { platform: 'macos', label: 'ZIP · 解压即用 / Portable', recommended: false };
    return null;
  }

  if (lower.includes('windows')) {
    if (lower.endsWith('.msi'))
      return { platform: 'windows', label: 'MSI · 安装版 / Installer', recommended: true };
    if (lower.includes('portable') && lower.endsWith('.zip'))
      return { platform: 'windows', label: 'ZIP · 绿色版 / Portable', recommended: false };
    if (lower.endsWith('.exe'))
      return { platform: 'windows', label: 'EXE · Setup', recommended: false };
    return null;
  }

  if (lower.includes('linux')) {
    const arch = lower.includes('arm64') ? 'ARM64' : 'x86_64';
    if (lower.endsWith('.appimage'))
      return { platform: 'linux', label: `AppImage · ${arch}`, recommended: true };
    if (lower.endsWith('.deb'))
      return { platform: 'linux', label: `DEB · Debian/Ubuntu · ${arch}`, recommended: false };
    if (lower.endsWith('.rpm'))
      return { platform: 'linux', label: `RPM · Fedora/RHEL · ${arch}`, recommended: false };
    return null;
  }

  return null;
}

export function parseRelease(raw: RawRelease): ParsedRelease {
  const buckets: Record<Platform, ReleaseAsset[]> = {
    macos: [],
    windows: [],
    linux: [],
  };

  for (const asset of raw.assets ?? []) {
    const info = classifyAsset(asset.name);
    if (!info) continue;
    buckets[info.platform].push({
      name: asset.name,
      url: asset.browser_download_url,
      size: asset.size,
      label: info.label,
      recommended: info.recommended,
    });
  }

  const order: Platform[] = ['macos', 'windows', 'linux'];
  const platforms: PlatformDownloads[] = order
    .map((platform) => ({
      platform,
      assets: buckets[platform].sort((a, b) =>
        a.recommended === b.recommended ? 0 : a.recommended ? -1 : 1,
      ),
    }))
    .filter((p) => p.assets.length > 0);

  return {
    version: raw.tag_name || raw.name,
    publishedAt: raw.published_at,
    htmlUrl: raw.html_url,
    platforms,
  };
}

export const REPO_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;
const RELEASES_API = `${REPO_API}/releases`;
const ATOM_URL = `${GITHUB_URL}/releases.atom`;

/** GitHub API headers — adds auth (1000 req/h) when GITHUB_TOKEN is set (build/CI). */
function ghHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  const token =
    typeof process !== 'undefined' ? process.env?.GITHUB_TOKEN : undefined;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/** Fetch the latest non-draft release via the API (includes prereleases). */
export async function fetchLatestRelease(): Promise<ParsedRelease> {
  const res = await fetch(`${RELEASES_API}?per_page=30`, { headers: ghHeaders() });
  if (!res.ok) throw new Error(`GitHub API responded with ${res.status}`);
  const list = (await res.json()) as (RawRelease & { draft?: boolean })[];
  const rel = list.find((r) => !r.draft);
  if (!rel) throw new Error('No published release found');
  return parseRelease(rel);
}

/** Resolve the latest release tag from the Atom feed (NOT rate-limited). */
export async function fetchLatestTag(): Promise<string | null> {
  const res = await fetch(ATOM_URL);
  if (!res.ok) return null;
  const xml = await res.text();
  const m = xml.match(/releases\/tag\/([^"<]+)/);
  return m ? m[1] : null;
}

/**
 * Construct the standard download set for a version from the release naming
 * convention (olenro/.github/workflows/release.yml) — no API call, so it can
 * never be rate-limited. File sizes are unavailable this way.
 */
export function buildStandardDownloads(version: string): ParsedRelease {
  const names = [
    `Olenro-${version}-macOS.dmg`,
    `Olenro-${version}-macOS.zip`,
    `Olenro-${version}-Windows.msi`,
    `Olenro-${version}-Windows-Portable.zip`,
    `Olenro-${version}-Linux-x86_64.AppImage`,
    `Olenro-${version}-Linux-x86_64.deb`,
    `Olenro-${version}-Linux-x86_64.rpm`,
    `Olenro-${version}-Linux-arm64.AppImage`,
    `Olenro-${version}-Linux-arm64.deb`,
    `Olenro-${version}-Linux-arm64.rpm`,
  ];
  return parseRelease({
    tag_name: version,
    name: version,
    published_at: '',
    html_url: `${RELEASES_URL}/tag/${version}`,
    assets: names.map((name) => ({
      name,
      browser_download_url: `${GITHUB_URL}/releases/download/${version}/${name}`,
      size: 0,
    })),
  });
}

/**
 * Build-time release resolver. Used by the server component so visitors never
 * hit the GitHub API (avoids the 60 req/h rate limit seen on the live client).
 * - With GITHUB_TOKEN (CI): the API, for real assets + file sizes.
 * - Otherwise: Atom feed for the tag + constructed download URLs (API-free).
 */
export async function getReleaseForBuild(): Promise<ParsedRelease | null> {
  const hasToken =
    typeof process !== 'undefined' && Boolean(process.env?.GITHUB_TOKEN);
  if (hasToken) {
    try {
      return await fetchLatestRelease();
    } catch {
      /* fall through to the API-free path */
    }
  }
  const tag = await fetchLatestTag().catch(() => null);
  if (tag) return buildStandardDownloads(tag);
  try {
    return await fetchLatestRelease();
  } catch {
    return null;
  }
}

/** Fetch the repository's star count (best-effort) for the landing-page stat. */
export async function fetchStars(): Promise<number | null> {
  try {
    const res = await fetch(REPO_API, { headers: ghHeaders() });
    if (!res.ok) return null;
    const raw = (await res.json()) as { stargazers_count?: number };
    return raw.stargazers_count ?? null;
  } catch {
    return null;
  }
}

export function detectPlatform(userAgent: string): Platform | null {
  const ua = userAgent.toLowerCase();
  if (/android|iphone|ipad|ipod|mobile/.test(ua)) return null;
  if (ua.includes('mac')) return 'macos';
  if (ua.includes('win')) return 'windows';
  if (ua.includes('linux') || ua.includes('x11')) return 'linux';
  return null;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}
