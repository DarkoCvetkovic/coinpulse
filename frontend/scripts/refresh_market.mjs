import process from 'node:process'
import { readFile, writeFile } from 'node:fs/promises'
import { latestSnapshot, validQuotes } from '../src/utils/marketSnapshot.js'

const bundled = new URL('../src/assets/market-snapshot.json', import.meta.url)
const published = new URL('../public/market-snapshot.json', import.meta.url)
const candidates = [JSON.parse(await readFile(bundled, 'utf8'))]
try {
  candidates.push(JSON.parse(await readFile(process.argv[2], 'utf8')))
} catch (error) {
  if (error.code !== 'ENOENT') console.warn('Could not read previous market snapshot')
}
try {
  const env = await readFile(new URL('../.env.production', import.meta.url), 'utf8')
  const base = env.match(/^VITE_API_BASE_URL=(.+)$/m)[1].trim()
  const response = await fetch(new URL('/api/public/market', base), { signal: AbortSignal.timeout(90000) })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const quotes = await response.json()
  if (!validQuotes(quotes)) throw new Error('Invalid market quotes')
  candidates.push(quotes)
} catch (error) {
  console.warn('::warning::Market refresh failed. Retaining the latest saved quotes. ' + error.message)
}
const quotes = latestSnapshot(...candidates)
if (!quotes.length) throw new Error('No valid market snapshot to publish')
const json = JSON.stringify(quotes, null, 2) + '\n'
await writeFile(bundled, json)
await writeFile(published, json)
