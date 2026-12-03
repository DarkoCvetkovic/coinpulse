import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { serveMarketQuotes } from '../fixtures/market-quotes'

test.use({
  storageState: { cookies: [], origins: [] },
  viewport: { width: 360, height: 800 },
  deviceScaleFactor: 1,
  locale: 'en-US',
  timezoneId: 'UTC',
})

test('Mobile navigation, price table and privacy dialog are accessible and fit the screen', async ({
  page,
  browserName,
}) => {
  const snapshotTime = '2026-12-01T12:00:00.000Z'
  await page.clock.setFixedTime(new Date(snapshotTime))
  await serveMarketQuotes(page, snapshotTime)
  await page.goto('/')
  const header = page.getByRole('navigation', { name: 'Main navigation' })
  const quotes = page.getByRole('table', { name: 'Market quotes in US dollars' })
  await expect(quotes.getByRole('row').nth(1)).toBeVisible()
  // Filter to a stable quote to keep the screenshot focused on the mobile table layout.
  await page.getByTestId('asset-search').fill('bitcoin')
  await expect(quotes.getByRole('row')).toHaveCount(2)
  const checkAccessibility = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })),
    ).toEqual([])
  }
  await checkAccessibility()
  const comparePixels = browserName === 'chromium' && process.platform === 'linux'
  for (const [name, element] of [
    ['navigation', header],
    ['quotes', quotes],
  ] as const) {
    const box = await element.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(360)
    if (comparePixels)
      await expect
        .soft(element)
        .toHaveScreenshot(name + '.png', { animations: 'disabled', maxDiffPixelRatio: 0.002 })
  }
  await page.locator('footer').getByRole('button', { name: 'Privacy', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Privacy', exact: true })).toBeInViewport()
  await checkAccessibility()
  if (comparePixels)
    await expect(dialog).toHaveScreenshot('privacy.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.002,
    })
})
