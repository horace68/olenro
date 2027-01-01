import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { oramaStaticClient } from 'fumadocs-core/search/client/orama-static';
import { staticSearchOptions } from '../lib/search-locale';

// Exercise the real Fumadocs client against the static export without a server.
const index = readFileSync('out/api/search', 'utf8');
globalThis.fetch = async () => new Response(index);

async function checkSearch() {
  for (const [locale, query, path] of [
    ['zh', '代理', '/proxy/service'],
    ['zh', '代理服务', '/proxy/service'],
    ['zh', 'MCP', '/mcp'],
    ['ja', 'プロキシ', '/proxy/service'],
    ['en', 'proxy', '/proxy/service'],
  ]) {
    const client = oramaStaticClient({ locale, ...staticSearchOptions });
    const hits = await client.search(query);
    assert.ok(
      hits.some(
        ({ url }) =>
          url.includes('/' + locale + '/docs/') && url.includes(path),
      ),
      `${locale} search for ${query} did not find ${path}`,
    );
    console.log(locale, query, hits.length);
  }
}

void checkSearch();
