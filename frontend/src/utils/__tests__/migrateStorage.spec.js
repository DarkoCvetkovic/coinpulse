import { expect, it } from 'vitest'
import { migrateStorage } from '../migrateStorage'

it('preserves saved values and gives newer settings precedence on repeated visits', () => {
  const storage = new Map([
    ['coinpulse-stars', '["BTC"]'],
    ['coinpulse-units', '{"BTC":1}'],
    ['crypto-price-trail-units', '{"ETH":2}'],
    ['unrelated', 'keep'],
  ])
  const adapter = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  }
  migrateStorage(adapter, ['-stars', '-units'])
  migrateStorage(adapter, ['-stars', '-units'])
  expect(Object.fromEntries(storage)).toEqual({
    'crypto-price-trail-stars': '["BTC"]',
    'crypto-price-trail-units': '{"ETH":2}',
    unrelated: 'keep',
  })
})
