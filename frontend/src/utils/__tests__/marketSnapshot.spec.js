import { describe, expect, it } from 'vitest'
import { assertHealthyMarket, latestSnapshot } from '../marketSnapshot'

const now = Date.UTC(2026, 11, 5, 12)
const quote = (symbol, offset) => ({
  name: symbol, symbol, price: 1, updated: new Date(now + offset).toISOString(),
})
const full = Array.from({length: 20}, (_, i) => quote(String(i), 0))

describe('market snapshots', () => {
  it('uses the newer catalog while retaining the latest individual timestamps', () => {
    const cached = [quote('BTC', -300), quote('ETH', 0), quote('OLD', -300)]
    const api = [quote('BTC', -100), quote('ETH', -50), quote('NEW', -100)]
    for (const sources of [[cached, api], [api, cached]]) {
      expect(latestSnapshot(...sources)).toEqual([api[0], cached[1], api[2]])
    }
  })

  it('accepts a complete recent response and the freshness boundary', () => {
    expect(() => assertHealthyMarket(full, now + 30 * 60000)).not.toThrow()
  })

  it.each([
    ['missing asset', full.slice(1)],
    ['duplicate asset', [...full.slice(1), full[1]]],
    ['one stale quote', [...full.slice(1), quote('0', -30 * 60000 - 1)]],
    ['future quote', [...full.slice(1), quote('0', 60001)]],
    ['invalid timestamp', [...full.slice(1), {...full[0], updated:'invalid'}]],
  ])('rejects %s', (_, quotes) => {
    expect(() => assertHealthyMarket(quotes, now)).toThrow()
  })
})
