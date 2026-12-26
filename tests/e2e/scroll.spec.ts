import { expect, test, type Page } from '@playwright/test'

// Native keyboard scrolling can still be in flight when an early position assertion passes.
async function settleKeyboardScroll(page: Page, key: string) {
  await page.keyboard.press(key)
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let last = scrollY
        let stable = 0
        const check = () => {
          const current = scrollY
          stable = current === last ? stable + 1 : 0
          last = current
          if (stable >= 8) resolve()
          else requestAnimationFrame(check)
        }
        requestAnimationFrame(check)
      }),
  )
}

const preview = './?smooth-scroll=1&scroll-test=1'

test('native scrolling remains the default', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-scroll-mode',
    'lenis',
  )
  await page.mouse.wheel(0, 500)
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100)
})

test('preview coordinates Lenis and a scoped ScrollTrigger, then cleans up on navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(preview)
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-scroll-mode', 'lenis')
  await expect(root).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  await settleKeyboardScroll(page, 'End')
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(500)
  await settleKeyboardScroll(page, 'Home')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10)
  await settleKeyboardScroll(page, 'PageDown')
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100)
  await settleKeyboardScroll(page, 'PageUp')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50)
  await settleKeyboardScroll(page, 'Space')
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100)
  await settleKeyboardScroll(page, 'Home')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10)
  await page.mouse.wheel(0, 450)
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100)
  await expect
    .poll(async () =>
      Number(await root.getAttribute('data-scroll-test-progress')),
    )
    .toBeGreaterThan(0.05)
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.goBack()
  await expect(page).not.toHaveURL(/#projects$/)
  await page.goForward()
  await expect(page).toHaveURL(/#projects$/)
  await page.getByRole('button', { name: /Orbit Store/i }).click()
  await page.getByRole('link', { name: /Orbit Store/i }).click()
  await expect(root).not.toHaveAttribute('data-scroll-mode', 'lenis')
  await expect(root).not.toHaveClass(/\blenis\b/)
  await expect(root).not.toHaveAttribute('data-scroll-test-progress')
})

for (const mode of ['reduced', 'narrow'] as const) {
  test(`preview falls back to native scrolling for ${mode}`, async ({
    page,
  }) => {
    if (mode === 'reduced') await page.emulateMedia({ reducedMotion: 'reduce' })
    else await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(preview)
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      { timeout: 7000 },
    )
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-scroll-mode',
      'lenis',
    )
    await page.mouse.wheel(0, 400)
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(50)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width)
  })
}

test('failed preview initialization leaves native scrolling available', async ({
  page,
}) => {
  let blocked = 0
  await page.route(/lenis.*\.js(?:\?.*)?$/, (route) => {
    blocked++
    return route.abort()
  })
  await page.goto(preview)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-scroll-mode',
    'lenis',
  )
  expect(blocked).toBeGreaterThan(0)
  await page.mouse.wheel(0, 400)
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(50)
})

test('switching motion preference disposes and restores the preview controller', async ({
  page,
}) => {
  await page.goto(preview)
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-scroll-mode', 'lenis')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).not.toHaveAttribute('data-scroll-mode', 'lenis')
  await expect(root).not.toHaveClass(/\blenis\b/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(root).toHaveAttribute('data-scroll-mode', 'lenis')
  await page.mouse.wheel(0, 300)
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(50)
})

test('touch-capable devices retain native scroll in preview', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.goto(
    new URL(
      preview,
      process.env.PORTFOLIO_TEST_BASE_URL ?? 'http://localhost:3000/portfolio/',
    ).href,
  )
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  expect(await page.evaluate(() => navigator.maxTouchPoints)).toBeGreaterThan(0)
  await expect(page.locator('main')).not.toHaveAttribute(
    'data-projects-scene',
    /.*/,
  )
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-scroll-mode',
    'lenis',
  )
  await context.close()
})
