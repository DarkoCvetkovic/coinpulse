import { expect, test } from '@playwright/test'

test.use({ storageState: { cookies: [], origins: [] } })
for (const width of [360, 390, 1280]) {
  test('Guest market navigation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.route('**/api/public/market', r => r.fulfill({ status: 503, body: '' }))
    await page.goto('/')
    await expect(page.getByTestId('source')).toContainText('Demo')
    await expect(page.getByRole('heading', { name: 'Market pulse.' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByTestId('asset-search').fill('bitcoin')
    await page.getByTestId('star-BTC').click()
    await page.reload()
    await page.getByTestId('tab-Watchlist').click()
    await expect(page.getByTestId('select-BTC')).toBeVisible()
    await page.getByTestId('tab-Holdings').click()
    await page.getByTestId('units').fill('2')
    await page.getByTestId('save-units').click()
    await expect(page.getByText('BTC · 2 units')).toBeVisible()
    await page.getByTestId('tab-Compare').click()
    await expect(page.getByRole('meter')).toHaveCount(2)
    await expect(page.getByRole('link', { name: /QA portfolio/i })).toHaveCount(0)
  })
}
test('Provider timestamp marks stale snapshots', async ({ page }) => {
  await page.route('**/api/public/market', r =>
    r.fulfill({
      json: [
        { name: 'Bitcoin', symbol: 'BTC', price: 2, change: null, updated: '2020-01-01T00:00:00Z' },
      ],
    }),
  )
  await page.goto('/')
  await expect(page.getByTestId('source')).toContainText('Delayed')
  await expect(page.getByText('Unavailable over 24 hours')).toBeVisible()
})
test('Market brief, asset deep link, guide and promotion', async ({ page }) => {
  await page.route('**/api/public/market', r => r.fulfill({ status: 503, body: '' }))
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Open planner' })).toHaveAttribute(
    'href',
    'https://www.worldtimehelp.com/',
  )
  await page.getByTestId('select-BTC').click()
  await expect(page).toHaveURL(/asset\/BTC$/)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Bitcoin.' })).toBeVisible()
  await page.getByRole('button', { name: 'Add to watchlist' }).click()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Market brief', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Largest moves by magnitude' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Field guide', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Tracking a position' })).toBeVisible()
})

test('Ranks movers and converts using the displayed snapshot', async ({ page }) => {
  await page.route('**/api/public/market', r => r.fulfill({json:[
    {symbol:'BTC',name:'Bitcoin',price:200,change:3,updated:new Date().toISOString()},
    {symbol:'ETH',name:'Ethereum',price:50,change:-2,updated:new Date().toISOString()},
  ]}))
  await page.goto('/movers/')
  await expect(page.getByRole('article').filter({has: page.getByRole('heading',{name:'Losers'})})).toContainText('Ethereum')
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Converter'}).click()
  await page.getByLabel('Amount').fill('2')
  await page.getByRole('combobox',{name:'To',exact:true}).selectOption('ETH')
  await expect(page.locator('output')).toHaveText('8 ETH')
  await expect(page).toHaveTitle('Converter | CoinPulse')
})

test('News is reachable from the mobile header and links to dated publisher articles', async ({page}) => {
  await page.setViewportSize({width:320,height:800})
  await page.goto('/')
  const nav = page.getByRole('navigation',{name:'Main navigation'})
  for (const link of await nav.getByRole('link').all()) {
    const box = await link.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
  await nav.getByRole('link',{name:'Latest news'}).click()
  await expect(page.getByRole('heading',{name:'Latest crypto news.'})).toBeVisible()
  const urls = await page.locator('.news-list a').evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(urls.some(url=>url?.startsWith('https://blog.ethereum.org/'))).toBeTruthy()
  expect(urls.some(url=>url?.startsWith('https://bitcoinops.org/en/newsletters/'))).toBeTruthy()
})
