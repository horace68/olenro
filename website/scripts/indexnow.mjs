import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const [action, ...args] = process.argv.slice(2);
const origin = new URL('https://olenro.com');
const key = process.env.INDEXNOW_KEY;
const endpoint = 'https://api.indexnow.org/indexnow';
const validKey = /^[a-zA-Z0-9-]{8,128}$/.test(key ?? '');

function get(url, options) {
  return fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(10_000),
    ...options,
  });
}

function canonicalUrl(value) {
  const url = new URL(value, origin);
  if (
    url.origin !== origin.origin ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error('IndexNow accepts only canonical public paths on this site.');
  }
  url.pathname = url.pathname.replace(/\/?$/, '/');
  return url.href;
}

function xmlText(text) {
  return text
    ?.trim()
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&apos;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&');
}

async function readSitemap() {
  const response = await get(new URL('/sitemap.xml', origin), {
    cache: 'no-store',
  });
  if (response.status !== 200) {
    await response.body?.cancel();
    throw new Error(`Sitemap returned HTTP ${response.status}.`);
  }
  const xml = await response.text();
  const entries = new Map();
  for (const [, item] of xml.matchAll(/<url>\s*([\s\S]*?)<\/url>/g)) {
    const location = xmlText(item.match(/<loc>([^<]+)<\/loc>/)?.[1]);
    if (!location?.startsWith(origin.origin + '/')) {
      throw new Error('Sitemap contains a non-canonical URL.');
    }
    entries.set(canonicalUrl(location), true);
  }
  if (!entries.size) throw new Error('Missing canonical sitemap entries.');
  return entries;
}

function requireKey() {
  if (!validKey) {
    throw new Error('Set INDEXNOW_KEY to 8–128 letters, digits or dashes.');
  }
}

async function verifyKey() {
  requireKey();
  const location = new URL(`/${key}.txt`, origin);
  const response = await get(location, {
    headers: { 'Accept-Language': 'zh-CN' },
    cache: 'no-store',
  });
  if (
    response.status !== 200 ||
    !response.headers.get('content-type')?.startsWith('text/plain')
  ) {
    await response.body?.cancel();
    throw new Error(`Live IndexNow key is unavailable (HTTP ${response.status}).`);
  }
  if ((await response.text()) !== key) {
    throw new Error('Live IndexNow key does not match INDEXNOW_KEY.');
  }
  return location.href;
}

async function isEligible(url, sitemap) {
  const response = await get(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'IndexNowVerifierBot' },
    cache: 'no-store',
  });
  if (!sitemap.has(url)) {
    await response.body?.cancel();
    return response.status === 404 || response.status === 410 ||
      [301, 308].includes(response.status);
  }
  if (
    response.status !== 200 ||
    !response.headers.get('content-type')?.startsWith('text/html') ||
    /\bnoindex\b/i.test(response.headers.get('x-robots-tag') ?? '')
  ) {
    await response.body?.cancel();
    return false;
  }
  const html = await response.text();
  const head = html.split(/<\/head>/i, 1)[0];
  if (/<meta\b(?=[^>]*\bname=["'](?:robots|bingbot)["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)[^>]*>/i.test(head)) {
    return false;
  }
  const canonical = head.match(/<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/i)?.[1];
  return !canonical || new URL(xmlText(canonical), url).href === url;
}

async function submit(urls, sitemap, strict = false) {
  if (!urls.length) {
    console.log('IndexNow: no changed URLs.');
    return;
  }
  const keyLocation = await verifyKey();
  const eligible = [];
  for (let offset = 0; offset < urls.length; offset += 8) {
    const block = urls.slice(offset, offset + 8);
    const result = await Promise.all(block.map((url) => isEligible(url, sitemap)));
    eligible.push(...block.filter((_, index) => result[index]));
  }
  if (eligible.length < urls.length) {
    const count = urls.length - eligible.length;
    if (strict) throw new Error(`IndexNow: ${count} URL(s) failed live eligibility checks.`);
    console.warn(`IndexNow: skipped ${count} URL(s) that failed live eligibility checks.`);
  }
  for (let offset = 0; offset < eligible.length; offset += 10_000) {
    const urlList = eligible.slice(offset, offset + 10_000);
    const response = await get(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: origin.hostname, key, keyLocation, urlList }),
    });
    await response.body?.cancel();
    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`IndexNow submission failed (HTTP ${response.status}).`);
    }
    const pending = response.status === 202 ? ' (key validation pending)' : '';
    console.log(`IndexNow: HTTP ${response.status} for ${urlList.length} URL(s)${pending}.`);
  }
}

function explicitUrls(paths, sitemap) {
  return paths.map((value) => {
    const url = canonicalUrl(value);
    if (!sitemap.has(url)) {
      throw new Error('An explicitly requested URL is absent from the live sitemap.');
    }
    return url;
  });
}

async function prepare(snapshotPath) {
  if (!key) return;
  requireKey();
  writeFileSync(`out/${key}.txt`, key, 'utf8');
  try {
    const before = await readSitemap();
    writeFileSync(snapshotPath, JSON.stringify([...before.keys()]), 'utf8');
  } catch {
    console.warn('IndexNow: previous sitemap unavailable; automatic diff skipped.');
  }
}

async function finish(snapshotPath) {
  if (!key) return;
  requireKey();
  const after = await readSitemap();
  const paths = (process.env.INDEXNOW_CHANGED_PATHS ?? '').split(/\s+/).filter(Boolean);
  const changed = new Set(explicitUrls(paths, after));
  if (existsSync(snapshotPath)) {
    const before = new Set(JSON.parse(readFileSync(snapshotPath, 'utf8')));
    for (const url of after.keys()) {
      if (!before.has(url)) changed.add(url);
    }
    for (const url of before) {
      if (!after.has(url)) changed.add(url);
    }
  }
  await submit([...changed], after);
}

try {
  if (action === 'prepare' && args.length === 1) {
    await prepare(args[0]);
  } else if (action === 'finish' && args.length === 1) {
    await finish(args[0]);
  } else if (action === 'verify') {
    await verifyKey();
    console.log('IndexNow: live key verified.');
  } else if (action === 'submit' && args.length) {
    requireKey();
    const sitemap = await readSitemap();
    await submit([...new Set(explicitUrls(args, sitemap))], sitemap, true);
  } else {
    throw new Error('Use verify, or submit followed by one or more public paths.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
