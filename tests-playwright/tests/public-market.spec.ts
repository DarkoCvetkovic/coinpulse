import { serveMarketQuotes } from '../fixtures/market-quotes'
import { expect, test } from '@playwright/test'

test.use({ storageState: { cookies: [], origins: [] } })
for (const width of [360, 390, 1280]) {
  test('Guest market navigation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await serveMarketQuotes(page)
    await page.goto('/')
    await expect(page.getByTestId('source')).toContainText('CoinMarketCap')
    await expect(page.getByRole('heading', { name: 'Market Trail.' })).toBeVisible()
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
  await serveMarketQuotes(page)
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
  await expect(page).toHaveTitle('Converter | Crypto Price Trail')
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

test('Information topics open at the footer, switch in place and return keyboard focus', async ({page}) => {
  await page.goto('/')
  const footer = page.locator('.market-footer')
  const trigger = footer.getByRole('button',{name:'Privacy'})
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading',{name:'Saved on your device'})).toBeVisible()
  await dialog.getByRole('button',{name:'Disclaimer'}).click()
  await expect(dialog.getByRole('heading',{name:'Prices and timestamps'})).toBeVisible()
  await dialog.getByRole('button',{name:'Contact us'}).click()
  await expect(dialog.getByRole('link',{name:/Contact the maintainer/})).toHaveAttribute('href','https://www.linkedin.com/in/darkocvetkovic/')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await footer.getByRole('link',{name:'Field guide'}).click()
  await expect(page.getByRole('heading',{name:'Field guide.'})).toBeInViewport()
})

for(const [path,heading] of [['privacy','Saved on your device'],['disclaimer','Prices and timestamps'],['contact','Report a price discrepancy']]){
  test('Information deep link: '+path, async ({page})=>{
    await page.goto('/'+path+'/')
    await expect(page.getByRole('heading',{name:heading})).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading',{name:heading})).toBeVisible()
  })
}

test('Invalid asset, empty search and removal of the last watchlist entry', async ({page})=>{
  await serveMarketQuotes(page)
  await page.goto('/asset/NO_SUCH_SYMBOL')
  await expect(page.getByRole('heading',{name:'Asset unavailable'})).toBeVisible()
  await page.getByRole('link',{name:'← Market overview'}).click()
  await page.getByTestId('asset-search').fill('no such coin')
  await expect(page.locator('.quotes tbody tr')).toHaveCount(0)
  await expect(page.getByText(/No matching assets/)).toBeVisible()
  await page.getByTestId('asset-search').fill('ETH')
  await page.getByTestId('star-ETH').click()
  await page.getByTestId('select-ETH').click()
  await page.getByRole('button',{name:'Remove from watchlist'}).click()
  await page.goto('/')
  await page.getByTestId('tab-Watchlist').click()
  await expect(page.locator('.quotes tbody tr')).toHaveCount(0)
})

test('Saved holding is revalued after reload and zero replaces the previous quantity',async({page})=>{
  const coin={name:'Bitcoin',symbol:'BTC',price:200,change:0,updated:new Date().toISOString()}
  await page.route('**/api/public/market',r=>r.fulfill({json:[coin]}))
  await page.goto('/')
  await expect(page.getByTestId('source')).toContainText('CoinMarketCap')
  await page.getByTestId('tab-Holdings').click()
  await page.getByTestId('units').fill('1.5')
  await page.getByTestId('save-units').click()
  coin.price=300
  await page.reload()
  await page.getByTestId('tab-Holdings').click()
  await expect(page.getByText('BTC · 1.5 units · $450.00')).toBeVisible()
  await page.getByTestId('units').fill('0')
  await page.getByTestId('save-units').click()
  await expect(page.getByText('BTC · 0 units · $0.00')).toBeVisible()
})

test('Converter rejects negative input and calculates USD and same-asset conversions',async({page})=>{
  await page.route('**/api/public/market',r=>r.fulfill({json:[{name:'Bitcoin',symbol:'BTC',price:250,change:0,updated:new Date().toISOString()}]}))
  await page.goto('/converter')
  const amount=page.getByLabel('Amount')
  await amount.fill('-2')
  await expect(page.locator('output')).toHaveText('Enter a valid amount')
  await amount.fill('0.5')
  await expect(page.locator('output')).toHaveText('125 USD')
  await page.getByRole('combobox',{name:'To',exact:true}).selectOption('BTC')
  await expect(page.locator('output')).toHaveText('0.5 BTC')
})

test('Flat and missing changes are excluded from both mover lists',async({page})=>{
  const updated=new Date().toISOString()
  await page.route('**/api/public/market',r=>r.fulfill({json:[{name:'Bitcoin',symbol:'BTC',price:250,change:0,updated},{name:'Ethereum',symbol:'ETH',price:25,change:null,updated}]}))
  await page.goto('/movers')
  await expect(page.getByText('No qualifying assets in this snapshot.')).toHaveCount(2)
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Market brief'}).click()
  await expect(page.getByRole('heading',{name:'The past 24 hours'})).toBeVisible()
  await expect(page.locator('.reading article')).toContainText('1 finished flat')
})

test('Live quotes retain their timestamp through an outage and recover on the next refresh', async ({page})=>{
  const start = new Date('2026-12-01T12:00:00Z')
  await page.clock.install({time:start})
  let offline=false
  let price=100
  let timestamp=start.toISOString()
  await page.route('**/api/public/market', route => offline
    ? route.fulfill({status:503,body:''})
    : route.fulfill({json:[{name:'Bitcoin',symbol:'BTC',price,change:0,updated:timestamp}]}))
  await page.goto('/')
  const source=page.getByTestId('source')
  await expect(source).toContainText('CoinMarketCap')
  const originalTime=(await source.innerText()).split(' · ')[1]
  offline=true
  await page.clock.fastForward('11:00')
  await expect(source).toHaveText('Delayed · '+originalTime)
  await expect(page.locator('.quotes tbody')).toContainText('$100.00')
  offline=false
  price=125
  timestamp=new Date(start.getTime()+16*60_000).toISOString()
  await page.clock.fastForward('05:00')
  await expect(source).toContainText('CoinMarketCap')
  await expect(source).not.toContainText(originalTime)
  await expect(page.locator('.quotes tbody')).toContainText('$125.00')
})

test('Position editor stays compact and restores the quantity for each selected asset', async ({page})=>{
  await page.setViewportSize({width:1920,height:1080})
  await serveMarketQuotes(page)
  await page.goto('/')
  await page.getByTestId('tab-Holdings').click()
  const asset=page.getByTestId('primary'), units=page.getByTestId('units')
  expect((await asset.boundingBox())!.width).toBeLessThanOrEqual(220)
  expect((await units.boundingBox())!.width).toBeLessThanOrEqual(180)
  await units.fill('2.5')
  await page.getByTestId('save-units').click()
  await asset.selectOption('ETH')
  await expect(units).toHaveValue('')
  await asset.selectOption('BTC')
  await expect(units).toHaveValue('2.5')
  await page.getByTestId('tab-Compare').click()
  await asset.selectOption('ETH')
  await expect(page.getByTestId('peer').locator('option[value="ETH"]')).toHaveCount(0)
  await expect(page.getByRole('meter')).toHaveCount(2)
})

test('Guest can return to public markets from login and from an unknown address', async ({page})=>{
  for(const [path,id] of [['/login','login-public-market'],['/not-a-page','not-found-home-link']]){
    await page.goto(path)
    await page.getByTestId(id).click()
    await expect(page.getByRole('heading',{name:'Market Trail.'})).toBeVisible()
  }
})

test('First visit during an outage, automatic retry, and offline reload', async ({ page }) => {
  await page.clock.install()
  let offline = true
  const updated = new Date().toISOString()
  await page.route('**/api/public/market', route => offline
    ? route.fulfill({ status: 503 })
    : route.fulfill({ json: [{ name: 'Bitcoin', symbol: 'BTC', price: 321, change: 1, updated }] }))
  await page.goto('/')
  const source = page.getByTestId('source')
  await expect(source).toContainText('Delayed · ')
  await expect(page.locator('.quotes tbody')).toContainText('Bitcoin')
  await expect(page.getByRole('button', { name: 'Retry prices' })).toBeVisible()
  offline = false
  await page.clock.fastForward(30000)
  await expect(source).toContainText('CoinMarketCap')
  const stamp = (await source.innerText()).split(' · ')[1]
  offline = true
  await page.reload()
  await expect(source).toHaveText('Delayed · ' + stamp)
  await expect(page.locator('.quotes tbody')).toContainText('$321.00')
})
