import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import process from 'node:process'

export async function checkMarketRoutes(site, quotes) {
  for (const {symbol} of quotes) {
    const url = new URL('asset/' + encodeURIComponent(symbol) + '/', site)
    const response = await fetch(url)
    assert.equal(response.status, 200, url.href)
    const html = await response.text()
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    assert.ok(canonical && new URL(canonical).pathname === url.pathname, 'Missing asset page at ' + url.href)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const quotes = JSON.parse(await readFile(new URL('../src/assets/market-snapshot.json', import.meta.url)))
  await checkMarketRoutes(process.argv[2], quotes)
}
