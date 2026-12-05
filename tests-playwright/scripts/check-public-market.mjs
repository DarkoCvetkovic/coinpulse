import { chromium } from '@playwright/test'
import { checkMarketRoutes } from '../../frontend/scripts/check_market_routes.mjs'
import { assertHealthyMarket, validQuotes } from '../../frontend/src/utils/marketSnapshot.js'

const site = new URL(process.env.PUBLIC_SITE_URL || 'https://darkocvetkovic.github.io/crypto-price-trail/')
if (!site.pathname.endsWith('/')) site.pathname += '/'

async function checkPublished() {
  const response = await fetch(new URL('market-snapshot.json', site))
  if (!response.ok) throw new Error('Published snapshot returned HTTP ' + response.status)
  const quotes = await response.json()
  if (!validQuotes(quotes)) throw new Error('Invalid published snapshot')
  await checkMarketRoutes(site, quotes)
}

async function checkLive() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const [response] = await Promise.all([
      page.waitForResponse(r => new URL(r.url()).pathname === '/api/public/market', { timeout: 90000 }),
      page.goto(site.href, { waitUntil: 'domcontentloaded' }),
    ])
    if (!response.ok()) throw new Error('Public market API returned HTTP ' + response.status())
    assertHealthyMarket(await response.json())
    await page.locator('.quotes tbody tr').first().waitFor({ timeout: 15000 })
  } finally {
    await browser.close()
  }
}

const checks = await Promise.allSettled([checkPublished(), checkLive()])
const failures = checks.filter(check => check.status === 'rejected')
if (failures.length) throw new AggregateError(failures.map(check => check.reason), 'Public market health checks failed')
