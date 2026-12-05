import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.use({ storageState: { cookies: [], origins: [] } })
const quotes = [
  {
    name: 'Bitcoin',
    symbol: 'BTC',
    price: 120,
    change: 2,
    marketCap: 1000,
    volume24h: 200,
    change7d: 3,
    change30d: 4,
    supply: 10,
    tags: ['payments'],
    updated: new Date().toISOString(),
  },
  {
    name: 'Ethereum',
    symbol: 'ETH',
    price: 50,
    change: -1,
    marketCap: 2000,
    volume24h: 100,
    change7d: -2,
    change30d: 1,
    supply: 40,
    tags: ['smart-contracts'],
    updated: new Date().toISOString(),
  },
]

test.beforeEach(async ({ page }) => {
  await page.route('**/api/public/market', r => r.fulfill({ json: quotes }))
})

test('Hero marker follows the ridge above the stationary CPT monogram', async ({ page }) => {
  await page.goto('/')
  const scene = page.locator('.coin-scene')
  await expect(scene.locator('.brand-avatar')).toBeVisible()
  await expect(scene.locator('.floating-coin, .orbit-ring')).toHaveCount(0)
  await expect(scene.locator('.scene-caption')).toHaveText('A clearer view of crypto')
  await expect(scene.locator('.brand-avatar')).toHaveCSS('width', '160px')
  const transforms = await scene.evaluate(el => {
    const svg = el.querySelector('svg')!
    const trace = el.querySelector('.summit')!
    const animation = trace.getAnimations()[0]
    animation.pause()
    animation.currentTime = 0
    const start = new DOMMatrix(getComputedStyle(trace).transform).m41
    animation.currentTime = 4500
    const turnaround = new DOMMatrix(getComputedStyle(trace).transform).m41
    animation.currentTime = 11000
    return {
      start,
      turnaround,
      end: new DOMMatrix(getComputedStyle(trace).transform).m41,
      svg: getComputedStyle(svg).transform,
      letters: getComputedStyle(svg.querySelector('.monogram')!).transform,
      iterations: animation.effect!.getTiming().iterations,
      opacity: getComputedStyle(trace).opacity,
    }
  })
  expect(transforms.start).toBe(-28)
  expect(transforms.turnaround).toBe(38)
  expect(transforms.end).toBe(transforms.start)
  expect(transforms.iterations).toBe(2)
  expect(transforms.svg).toBe('none')
  expect(transforms.letters).toBe('none')
  expect(transforms.opacity).toBe('1')
  await page.getByTestId('motion-toggle').click()
  await expect(scene.locator('.summit')).toHaveCSS('animation-name', 'none')
  await page.getByTestId('motion-toggle').click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(scene.locator('.summit')).toHaveCSS('animation-name', 'none')
})

for (const path of ['/asset/BTC', '/news', '/guide', '/']) {
  test('Expanded public content is accessible at ' + path, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    if (path === '/asset/BTC') await expect(page.getByTestId('asset-research')).toBeVisible()
    if (path === '/') {
      await page.getByTestId('tab-Compare').click()
      await expect(page.getByTestId('compare-research')).toBeVisible()
    }
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(result.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual(
      [],
    )
  })
}

test('Market metrics, categories, watchlist briefing and motion preference', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('market-sort').selectOption('cap')
  await expect(
    page.getByRole('table', { name: 'Market quotes in US dollars' }).getByRole('row').nth(1),
  ).toContainText('Ethereum')
  await page.getByTestId('market-category').selectOption('payments')
  await expect(
    page.getByRole('table', { name: 'Market quotes in US dollars' }).getByRole('row'),
  ).toHaveCount(2)
  await page.getByTestId('star-BTC').click()
  await expect(page.getByTestId('daily-brief')).toContainText('Bitcoin')
  await expect(
    page.getByTestId('market-heatmap').getByRole('link', { name: 'BTC +2.00%' }),
  ).toBeVisible()
  await page.getByTestId('motion-toggle').click()
  await page.reload()
  await expect(page.getByTestId('motion-toggle')).toHaveText('Resume animation')
})

test('Holding costs include fees, persist and exclude unpriced positions', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('crypto-price-trail-units', JSON.stringify({ BTC: 2, UNKNOWN: 5, ETH: 1 })),
  )
  await page.goto('/')
  await page.getByTestId('tab-Holdings').click()
  await page.getByTestId('cost-price').fill('100')
  await page.getByTestId('cost-fees').fill('4')
  await page.getByTestId('save-cost').click()
  await expect(page.getByTestId('portfolio-profit')).toHaveText('$36.00')
  await expect(page.getByTestId('portfolio-analytics')).toContainText('1 holding(s) have no quote')
  await expect(page.getByTestId('portfolio-analytics')).toContainText(
    '1 priced positions with costs',
  )
  await page.reload()
  await page.getByTestId('tab-Holdings').click()
  await expect(page.getByTestId('portfolio-profit')).toHaveText('$36.00')
})

test('Previous visit compares timestamps and malformed browser state recovers', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem(
      'crypto-price-trail-last-visit',
      JSON.stringify({
        savedAt: '2026-12-02T09:00:00Z',
        coins: [
          null,
          { symbol: 'BTC', price: 100, updated: '2026-12-02T09:00:00Z' },
          { symbol: 'ETH', price: 1, updated: 'bad' },
        ],
      }),
    )
    localStorage.setItem(
      'crypto-price-trail-observations',
      JSON.stringify({ BTC: [null, {}, { time: 1, price: 0 }], ETH: {} }),
    )
    localStorage.setItem('crypto-price-trail-stars', '{}')
    localStorage.setItem('crypto-price-trail-units', '[]')
  })
  await page.goto('/')
  await expect(page.getByTestId('return-brief')).toContainText('+20.00%')
  await expect(page.getByTestId('return-brief')).not.toContainText('ETH')
  await page.getByTestId('changes-watchlist').check()
  await expect(page.getByTestId('return-brief')).toContainText('No newer comparable quotes')
  expect(errors).toEqual([])
})

test('Chart opt-in, comparison configuration, range selection and provider failure', async ({
  page,
}) => {
  let requests = 0
  await page.route('https://s3.tradingview.com/**', r => {
    requests++
    return r.abort()
  })
  await page.goto('/')
  await page.getByTestId('tab-Compare').click()
  expect(requests).toBe(0)
  await page.getByTestId('load-chart').click()
  await expect(page.getByTestId('retry-chart')).toBeVisible()
  const config = () =>
    page.locator('.chart-host script').evaluate(el => JSON.parse(el.textContent || '{}'))
  expect(await config()).toMatchObject({
    scaleMode: 'Percentage',
    compareSymbol: { symbol: 'CRYPTO:ETHUSD' },
    dateRanges: ['1w|15'],
  })
  await page.getByTestId('chart-24h').click()
  await expect.poll(async () => (await config()).dateRanges).toEqual(['1d|15'])
  await page.getByTestId('chart-1M').click()
  await expect.poll(async () => (await config()).dateRanges).toEqual(['1m|60'])
  await page.getByTestId('retry-chart').click()
  await expect.poll(() => requests).toBeGreaterThan(3)
})

test('Asset research, glossary, FAQ and publisher filters', async ({ page }) => {
  await page.goto('/asset/BTC')
  await expect(page.getByRole('link', { name: /Official project/ })).toHaveAttribute(
    'href',
    'https://bitcoin.org/',
  )
  await page.goto('/guide')
  await page.getByTestId('glossary-search').fill('liquidity')
  await expect(page.getByRole('heading', { name: 'Liquidity', exact: true })).toBeVisible()
  await page.getByTestId('faq-0').click()
  await expect(
    page.getByText('Providers aggregate different venues', { exact: false }),
  ).toBeVisible()
  await page.goto('/news')
  await page.getByTestId('news-source').selectOption('Bitcoin Core')
  await expect(page.locator('.news-list li').first()).toContainText('Bitcoin Core')
  await page.getByTestId('news-search').fill('no-such-headline-xyz')
  await expect(
    page.getByText('No matching headlines. Try another publisher or search.'),
  ).toBeVisible()
})

test('New sections fit a narrow screen and respect reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.locator('.brand-avatar').first()).toHaveCSS('animation-name', 'none')
  await page.getByTestId('tab-Compare').click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
