import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import PublicMarket from '../PublicMarket.vue'

vi.mock('vue-router', () => ({ useRoute: () => ({ path: '/' }) }))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('keeps the last known quote and marks it delayed when refreshes fail', async () => {
  vi.useFakeTimers()
  const updated = new Date().toISOString()
  const quote = { name: 'Bitcoin', symbol: 'BTC', price: 1234, change: 3, updated }
  const request = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => [quote] })
    .mockRejectedValue(new Error('offline'))
  vi.stubGlobal('fetch', request)
  const wrapper = mount(PublicMarket, { global: { stubs: { RouterLink: true } } })
  try {
    await flushPromises()
    expect(wrapper.get('[data-testid="source"]').text()).toContain('CoinMarketCap')
    await vi.advanceTimersByTimeAsync(11 * 60 * 1000)
    expect(wrapper.get('[data-testid="source"]').text()).toContain('Delayed')
    expect(wrapper.get('.quotes').text()).toContain('$1,234.00')
  } finally {
    wrapper.unmount()
  }
})
