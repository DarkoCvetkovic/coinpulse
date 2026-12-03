import { describe, it, expect } from 'vitest'
import { money, compactMoney, percent, positionValue, visitChanges, sortedCoins, normalizeObservations, normalizeQuotes } from '../marketAnalytics'

describe('Public market analytics', () => {
  it('rejects corrupt visit entries and invalid provider dates', () => {
    const coins = [{ symbol: 'BTC', price: 110, updated: '2026-12-02T00:00:00Z' }]
    expect(visitChanges(coins, { coins: [null] })).toEqual([])
    expect(visitChanges(coins, { coins: [{ symbol: 'BTC', price: 100, updated: 'bad' }] })).toEqual([])
  })
  it('normalizes corrupt metadata and observation history without fabricating points', () => {
    expect(normalizeQuotes([{ symbol: 'BTC', tags: {} }])[0].tags).toEqual([])
    expect(normalizeObservations([null, {}, {time:2,price:100}, {time:1,price:90}, {time:2,price:110}, {time:3,price:-1}])).toEqual([{time:1,price:90},{time:2,price:110}])
    expect(normalizeObservations({})).toEqual([])
  })
  it('calculates cost basis including fees without claiming realized returns', () => {
    expect(positionValue(2, 120, { price: 100, fees: 4 })).toEqual({ value: 240, basis: 204, profit: 36, returnPct: 36/204*100 })
    expect(positionValue(2, 90, { price: 100, fees: 4 }).profit).toBe(-24)
  })
  it('keeps unknown costs and prices distinct from zero', () => {
    expect(positionValue(2, 120, undefined).profit).toBeNull()
    expect(positionValue(2, undefined, { price: 100, fees: 0 })).toBeNull()
    expect(positionValue(-1, 100)).toBeNull()
    expect(positionValue(2, 100, { price: 0, fees: 0 }).returnPct).toBeNull()
    expect(positionValue(2, 100, { price: -1, fees: 0 }).basis).toBeNull()
  })
  it('does not turn missing data into financial values', () => {
    for (const format of [money, compactMoney, percent]) {
      expect(format(null)).toBe('Unavailable')
      expect(format(NaN)).toBe('Unavailable')
    }
    expect(money(0)).toBe('$0.00')
  })
  it('compares only newer provider timestamps and matches asset identity', () => {
    const previous = { coins: [{ symbol:'BTC', price:100, updated:'2026-12-01T00:00:00Z' }] }
    expect(visitChanges([{ symbol:'BTC',price:110,updated:'2026-12-02T00:00:00Z' }],previous)[0].change).toBeCloseTo(10)
    expect(visitChanges([{ symbol:'BTC',price:110,updated:'2026-12-01T00:00:00Z' }],previous)).toEqual([])
    expect(visitChanges([{ symbol:'ETH',price:110,updated:'2026-12-02T00:00:00Z' }],previous)).toEqual([])
    expect(visitChanges([],null)).toEqual([])
  })
  it('sorts numeric values while placing unavailable values last and retaining input order', () => {
    const coins = [{name:'Bitcoin',symbol:'BTC',marketCap:100},{name:'Ethereum',symbol:'ETH',marketCap:null},{name:'Solana',symbol:'SOL',marketCap:200}]
    expect(sortedCoins(coins,'','','cap',{}).map(c=>c.symbol)).toEqual(['SOL','BTC','ETH'])
    expect(coins[0].symbol).toBe('BTC')
    expect(sortedCoins(coins,'bit','','rank',{})).toHaveLength(1)
    expect(sortedCoins(coins,'','Payments','rank',{BTC:{category:'Payments'}})).toHaveLength(1)
  })
})
