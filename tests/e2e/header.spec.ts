import { expect, test } from '@playwright/test'

test('header is immediately usable and has no liquid animation during the intro', async ({
  page,
}) => {
  await page.goto('./')
  const header = page.locator('[data-home-header]')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'intro')
  await expect(header.locator('svg:not([data-testid])')).toHaveCount(0)
  await expect(
    page.locator('[data-liquid-geometry], [data-liquid-path]'),
  ).toHaveCount(0)
  for (const control of [
    header,
    header.locator('[data-home-logo]'),
    header.locator('nav'),
    header.getByRole('link', { name: 'Download résumé' }),
  ]) {
    await expect(control).toBeVisible()
    await expect(control).toHaveCSS('transform', 'none')
  }
  await header.getByRole('link', { name: 'Abolfazl Bagheri, home' }).focus()
  await page.keyboard.press('Tab')
  await expect(
    header.getByRole('link', { name: 'Home', exact: true }),
  ).toBeFocused()
  await header.getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.getByRole('button', { name: /Orbit Store/i }).click()
  await page.getByRole('link', { name: /Orbit Store/i }).click()
  await expect(header).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to Selected Projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(
    page.getByRole('navigation', { name: 'Main navigation' }),
  ).toBeVisible()
})

test('header remains usable without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(baseURL!)
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Projects' })
    .click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('[data-liquid-geometry]')).toHaveCount(0)
  await context.close()
})
