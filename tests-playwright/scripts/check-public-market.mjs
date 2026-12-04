import { chromium } from '@playwright/test'
import { validQuotes, snapshotTime } from '../../frontend/src/utils/marketSnapshot.js'

const site = process.env.PUBLIC_SITE_URL || 'https://darkocvetkovic.github.io/crypto-price-trail/'
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const live = page.waitForResponse(response => new URL(response.url()).pathname === '/api/public/market',
    { timeout: 90000 })
  const table = async () => {
    await page.goto(site, { waitUntil: 'domcontentloaded' })
    await page.locator('.quotes tbody tr').first().waitFor({ timeout: 15000 })
  }
  const [, response] = await Promise.all([table(), live])
  if (!response.ok()) throw new Error('Public market API returned HTTP ' + response.status())
  const quotes = await response.json()
  if (!validQuotes(quotes)) throw new Error('Public market API returned invalid quotes')
  if (Date.now() - snapshotTime(quotes) > 30 * 60000) throw new Error('Market quotes are over 30 minutes old')
} finally {
  await browser.close()
}
