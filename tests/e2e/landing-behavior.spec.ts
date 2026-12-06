import { expect, test } from '@playwright/test'

for (const homePath of ['/', '/portfolio/']) {
  test(`portrait, glow and split text actually animate at ${homePath}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.addInitScript(() => {
      const original = HTMLImageElement.prototype.decode
      HTMLImageElement.prototype.decode = function () {
        if (!this.hasAttribute('data-critical-portrait'))
          return original.call(this)
        return new Promise<void>((resolve) => {
          ;(
            window as Window & { releasePortrait?: () => void }
          ).releasePortrait = resolve
        })
      }
    })
    await page.goto(homePath)
    const root = page.locator('html')
    const portrait = page.locator('[data-intro-portrait]')
    const light = page.locator('[data-ambient-light]')
    await expect(root).toHaveAttribute('data-intro', 'waiting')
    await expect(portrait).toHaveCSS('opacity', '0')
    await expect(portrait).toHaveCSS('filter', 'blur(14px)')
    const start = await portrait.evaluate((node) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform)
      return { scale: matrix.a, x: matrix.m41 }
    })
    expect(start.scale).toBeCloseTo(0.8)
    expect(start.x).toBeLessThan(0)
    await expect(light).toHaveCSS('opacity', '0.2')
    await page.evaluate(() =>
      (window as Window & { releasePortrait?: () => void }).releasePortrait?.(),
    )
    await expect(root).toHaveAttribute('data-intro', 'intro')
    for (const selector of ['.intro-name-char', '.intro-copy-word']) {
      const token = page.locator(selector).last()
      const state = await token.evaluate((node) => {
        const style = getComputedStyle(node)
        return {
          y: new DOMMatrixReadOnly(style.transform).m42,
          opacity: style.opacity,
          filter: style.filter,
        }
      })
      expect(state.y).toBeLessThan(0)
      expect(state.opacity).toBe('0')
      expect(state.filter).toMatch(/blur\(/)
    }
    await expect
      .poll(() =>
        portrait.evaluate((node) => Number(getComputedStyle(node).opacity)),
      )
      .toBeGreaterThan(0.1)
    await expect(root).toHaveAttribute('data-intro', 'complete', {
      timeout: 7000,
    })
    await expect(portrait).toHaveCSS('opacity', '1')
    await expect(portrait).toHaveCSS('transform', 'none')
    await expect(portrait).toHaveCSS('filter', 'none')
    await expect(light).toHaveCSS('opacity', '1')
    await expect(
      page.locator('.intro-name-char, .intro-copy-word'),
    ).toHaveCount(0)
  })
}

test('logo reveals the real name, remains hoverable and restores without moving navigation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const logo = page.getByRole('link', { name: 'Abolfazl Bagheri, home' })
  const name = logo.locator(':scope > span')
  const remainders = name.locator(':scope > span > span')
  const initialA = name.locator(':scope > span').first()
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    const nav = page.getByRole('navigation', { name: 'Main navigation' })
    const before = await nav.boundingBox()
    const initialPosition = await initialA.boundingBox()
    await logo.hover()
    await expect(remainders.first()).toHaveCSS('opacity', '1')
    await expect(remainders.last()).toHaveCSS('opacity', '1')
    await expect(name).toHaveText('Abolfazl Bagheri')
    expect(await initialA.boundingBox()).toEqual(initialPosition)
    await name.hover({ position: { x: 90, y: 15 } })
    await expect(name).toHaveCSS('visibility', 'visible')
    expect(await nav.boundingBox()).toEqual(before)
    const box = (await name.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    if (width <= 1100) await expect(nav).toHaveCSS('opacity', '0')
    else expect(box.x + box.width).toBeLessThan(before!.x)
    await page.screenshot({
      path: `output/playwright/landing-logo-${width}.png`,
    })
    await page.mouse.move(width - 1, 200)
    await expect(remainders.first()).toHaveCSS('opacity', '0')
    await expect(remainders.last()).toHaveCSS('opacity', '0')
    expect((await name.boundingBox())!.width).toBeLessThan(60)
    await logo.focus()
    await expect(remainders.first()).toHaveCSS('opacity', '1')
    await page.keyboard.press('Tab')
    await expect(
      nav.getByRole('link', { name: 'Home', exact: true }),
    ).toBeFocused()
    await expect(remainders.first()).toHaveCSS('opacity', '0')
    await expect(nav).toHaveCSS('opacity', '1')
    await expect(
      page.getByRole('link', { name: 'Download résumé' }),
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
})

test('Download serves the supplied PDF and the hero has no CTA buttons', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(
    page.getByRole('link', { name: /explore work|about me/i }),
  ).toHaveCount(0)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download résumé' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('Abolfazl-Bagheri-Resume.pdf')
  expect(await download.failure()).toBeNull()
  const file = await page.request.get(
    (await page
      .getByRole('link', { name: 'Download résumé' })
      .getAttribute('href'))!,
  )
  expect(file.ok()).toBe(true)
  expect((await file.body()).subarray(0, 5).toString()).toBe('%PDF-')
})
