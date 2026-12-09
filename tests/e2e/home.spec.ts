import { test, expect } from '@playwright/test'

test('hero and project navigation work', async ({ page }) => {
  await page.goto('./')
  await expect(
    page.getByRole('heading', { name: /Abolfazl Bagheri/i }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.getByRole('button', { name: /Orbit Store/i }).click()
  await page.getByRole('link', { name: /Orbit Store/i }).click()
  await expect(page).toHaveURL(/\/(?:portfolio\/)?projects\/orbit-store\/$/)
  await expect(page.getByRole('heading', { name: 'Orbit Store' })).toBeVisible()
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`hero fits and portrait loads at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('./')
    await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
    const portrait = page.getByAltText('Portrait of Abolfazl Bagheri')
    await expect(portrait).toBeAttached()
    expect(
      await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth),
    ).toBeGreaterThan(0)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(viewport.width)
  })
}

test('loader waits for portrait decoding, exits and unmounts', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode = function () {
      if (!this.hasAttribute('data-critical-portrait'))
        return original.call(this)
      return new Promise<void>((resolve) => {
        ;(window as Window & { releasePortrait?: () => void }).releasePortrait =
          resolve
      })
    }
  })
  await page.goto('./')
  const overlay = page.locator('[data-loading-overlay]')
  await expect(overlay).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'waiting')
  await expect(page.locator('[data-intro-portrait]')).toHaveCSS('opacity', '0')
  await page.evaluate(() =>
    (window as Window & { releasePortrait?: () => void }).releasePortrait?.(),
  )
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'intro')
  await expect(overlay).toHaveCount(0, { timeout: 3000 })
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 5000,
  })
  await expect(page.locator('[data-intro-portrait]')).toHaveCSS('opacity', '1')
  await expect(page.locator('[data-intro-portrait]')).toHaveCSS(
    'transform',
    'none',
  )
  expect(
    Number(
      await page
        .locator('[data-ambient-light]')
        .evaluate((node) =>
          getComputedStyle(node).getPropertyValue('--light-intensity'),
        ),
    ),
  ).toBeCloseTo(0.49)
  await expect(page.locator('[data-ambient-light]')).toHaveCSS(
    '--light-scale',
    '1',
  )
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
})

test('loader times out when decoding stalls', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLImageElement.prototype.decode = () => new Promise<void>(() => {})
  })
  await page.goto('./')
  const overlay = page.locator('[data-loading-overlay]')
  await expect(overlay).toBeVisible()
  await expect(overlay).toHaveCount(0, { timeout: 7000 })
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
})

test('failed decoding and reduced motion recover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    HTMLImageElement.prototype.decode = () =>
      Promise.reject(new Error('decode failed'))
  })
  await page.goto('./')
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0, {
    timeout: 4000,
  })
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  await expect(page.locator('[data-intro-portrait]')).toHaveCSS('opacity', '1')
  await expect(
    page.getByRole('link', { name: 'Projects', exact: true }),
  ).toBeVisible()
})

test('reduced motion interrupts the intro and restores unsplit content', async ({
  page,
}) => {
  await page.goto('./')
  const root = page.locator('html')
  const name = page.locator('[data-intro-name]').first()
  await expect(root).toHaveAttribute('data-intro', 'intro')
  await expect(name.locator('.intro-name-char')).toHaveCount(8)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).toHaveAttribute('data-intro', 'complete', {
    timeout: 1500,
  })
  await expect(name.locator('.intro-name-char')).toHaveCount(0)
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
  await expect(page.locator('[data-intro-portrait]')).toHaveCSS(
    'transform',
    'none',
  )
  await expect(
    page.getByRole('link', { name: 'Download résumé' }),
  ).toBeVisible()
})

test('light extends below the hero without intercepting interaction', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
  const light = page.locator('[data-ambient-light]')
  const hero = page.locator('#home')
  const lightBox = await light.boundingBox()
  const heroBox = await hero.boundingBox()
  expect(lightBox && heroBox && lightBox.y + lightBox.height).toBeGreaterThan(
    heroBox!.y + heroBox!.height,
  )
  await expect(light).toHaveCSS('pointer-events', 'none')
  await page.evaluate(() => window.scrollTo(0, 650))
})

test('page remains usable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(
    process.env.PORTFOLIO_TEST_BASE_URL ?? 'http://localhost:3000/portfolio/',
  )
  await expect(page.locator('[data-loading-overlay]')).toBeHidden()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
  await context.close()
})

test('home hydrates without browser errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('./')
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('prepaint loader fails open when app scripts cannot initialize', async ({
  page,
}) => {
  await page.clock.install()
  await page.route(/\/_next\/.*\.js(?:\?.*)?$/, (route) => route.abort())
  await page.goto('./', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'boot')
  await expect(page.locator('[data-loading-overlay]')).toBeVisible()
  await expect(page.locator('[data-intro-portrait]')).toBeHidden()
  await page.clock.fastForward(10_001)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'failed')
  await expect(page.locator('[data-loading-overlay]')).toBeHidden()
  await expect(page.locator('[data-intro-portrait]')).toBeVisible()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  await expect(page.locator('[data-loading-overlay]')).toBeHidden()
  await expect(
    page.getByRole('link', { name: 'Projects', exact: true }),
  ).toBeVisible()
})

test('navigation interrupts the intro and returning home remains usable', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'intro')
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await page.getByRole('button', { name: /Orbit Store/i }).click()
  await page.getByRole('link', { name: /Orbit Store/i }).click()
  await expect(page).toHaveURL(/orbit-store\/$/)
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to Selected Projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('[data-intro-portrait]')).toBeVisible()
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
  await expect(page.locator('[data-intro-portrait]')).toHaveCSS('opacity', '1')
})

test('split text keeps its accessible name and reverts after the master intro', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode = function () {
      if (!this.hasAttribute('data-critical-portrait'))
        return original.call(this)
      return new Promise<void>((resolve) => {
        ;(window as Window & { releasePortrait?: () => void }).releasePortrait =
          resolve
      })
    }
  })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'waiting')
  await page.evaluate(() =>
    (window as Window & { releasePortrait?: () => void }).releasePortrait?.(),
  )
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'intro')
  const heading = page.getByRole('heading', { name: /Abolfazl Bagheri/i })
  await expect(heading).toHaveCount(1)
  await expect(page.locator('[data-intro-name]').first()).toHaveAttribute(
    'aria-label',
    'Abolfazl',
  )
  expect(
    await page.locator('[data-intro-name] [aria-hidden="true"]').count(),
  ).toBeGreaterThan(8)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 6000,
  })
  await expect(page.locator('[data-intro-name]').first()).not.toHaveAttribute(
    'aria-label',
  )
  await expect(heading).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Projects', exact: true }),
  ).toBeVisible()
})

test('font readiness timeout leaves static text readable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document.fonts, 'ready', {
      get: () => new Promise(() => {}),
    })
  })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'intro', {
    timeout: 6000,
  })
  await expect(
    page.getByRole('heading', { name: /Abolfazl Bagheri/i }),
  ).toBeVisible()
  await expect(page.locator('[data-intro-name]').first()).not.toHaveAttribute(
    'aria-label',
  )
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 6000,
  })
  await expect(
    page.getByRole('link', { name: 'Projects', exact: true }),
  ).toBeVisible()
})
