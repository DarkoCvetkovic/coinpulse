import type { Page } from '@playwright/test'

export async function serveMarketQuotes(page: Page, updated = new Date().toISOString()) {
  await page.route('**/api/public/market', route =>
    route.fulfill({
      json: [
        { name: 'Bitcoin', symbol: 'BTC', price: 64250, change: 2.45, updated },
        { name: 'Ethereum', symbol: 'ETH', price: 3000, change: -1, updated },
      ],
    }),
  )
}
