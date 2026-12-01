import {test,expect} from '@playwright/test'

test('Demo navigation and forms fit a narrow phone', async ({page})=>{
  await page.setViewportSize({width:360,height:800})
  for(const path of ['/dashboard','/markets','/trade','/compare','/api-explorer','/files','/dynamic']){
    await page.goto(path)
    await expect(page.getByTestId('main-nav')).toBeVisible()
    await expect(page.locator('h1')).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
})
