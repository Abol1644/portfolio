import { expect, test } from '@playwright/test'

const light = '[data-ambient-light]'
const scene = 'main[data-light-preview="active"]'
const scale = (page: import('@playwright/test').Page) =>
  page
    .locator(light)
    .evaluate((node) =>
      Number(getComputedStyle(node).getPropertyValue('--light-scale')),
    )
const scrollToProgress = (
  page: import('@playwright/test').Page,
  progress: number,
) =>
  page.evaluate(
    (p) =>
      window.scrollTo({
        top:
          document.querySelector('#home')!.getBoundingClientRect().height * p,
        behavior: 'instant',
      }),
    progress,
  )

test('default uses the green Projects sequence without enabling the light preview', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  await expect(page.locator(scene)).toHaveCount(0)
  expect(await scale(page)).toBe(1)
  await scrollToProgress(page, 0.8)
  await expect.poll(() => scale(page)).toBeCloseTo(4, 1)
})

test('short desktop uses the complete light and Projects sequence alongside pixels', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await expect(page.locator('[data-home-pixels]')).toBeVisible()
  expect(await scale(page)).toBeCloseTo(1, 1)
  await scrollToProgress(page, 0.62)
  await expect.poll(() => scale(page)).toBeGreaterThan(2)
  await expect(page.locator(light)).toBeVisible()
  await expect(page.locator('#projects')).toHaveCSS('position', 'relative')
  // Check the rendered light, not just the animated CSS variable.
  const screenshot = await page.screenshot()
  const green = await page.evaluate(async (png) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const [red, green] = context.getImageData(5, 100, 1, 1).data
    return green - red
  }, screenshot.toString('base64'))
  expect(green).toBeGreaterThan(20)
  await scrollToProgress(page, 0)
  await expect.poll(() => scale(page)).toBeCloseTo(1, 1)
  await scrollToProgress(page, 0.62)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => scale(page)).toBeCloseTo(1, 1)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(() => scale(page)).toBeGreaterThan(2)
})

for (const query of [
  '?light-transition=1',
  '?smooth-scroll=1&light-transition=1',
]) {
  test(`light preview progresses and reverses ${query}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`./${query}`)
    await expect(page.locator(scene)).toHaveCount(1, { timeout: 8000 })
    const naturalHeight = await page.evaluate(
      () => document.documentElement.scrollHeight,
    )
    expect(await scale(page)).toBeCloseTo(1, 1)
    await scrollToProgress(page, 0.25)
    await expect.poll(() => scale(page)).toBeGreaterThan(1.5)
    await scrollToProgress(page, 0.5)
    await expect.poll(() => scale(page)).toBeGreaterThan(3)
    await expect(page.locator('[data-home-header]')).toBeHidden()
    await scrollToProgress(page, 1)
    await expect.poll(() => scale(page)).toBeCloseTo(10, 0)
    await expect(page.locator('#projects')).toHaveCSS(
      'color',
      'rgb(23, 37, 35)',
    )
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
    const headingImage = await page
      .getByRole('heading', { name: 'Projects' })
      .screenshot()
    const darkPixels = await page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const pixels = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      ).data
      let count = 0
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] < 100 && pixels[i + 1] < 100 && pixels[i + 2] < 100)
          count++
      return count
    }, headingImage.toString('base64'))
    expect(darkPixels).toBeGreaterThan(100)
    expect(await page.locator('.pin-spacer').count()).toBe(0)
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBeLessThanOrEqual(naturalHeight + 2)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(1440)
    await scrollToProgress(page, 0)
    await expect.poll(() => scale(page)).toBeCloseTo(1, 1)
    await expect(page.locator('[data-home-header]')).toBeVisible()
    await page.getByRole('link', { name: 'Projects', exact: true }).click()
    await page.getByRole('button', { name: /Orbit Store/i }).click()
    await page.getByRole('link', { name: /Orbit Store/i }).click()
    await expect(page.locator(scene)).toHaveCount(0)
    await expect(page.locator('.pin-spacer')).toHaveCount(0)
  })
}

test('early scroll is synchronized after intro', async ({ page }) => {
  await page.goto('./?light-transition=1')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'intro')
  await scrollToProgress(page, 0.5)
  await expect(page.locator(scene)).toHaveCount(1, { timeout: 8000 })
  await expect.poll(() => scale(page)).toBeGreaterThan(3)
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300)
})

test('work text stays legible at the light crossover and restores on reverse', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./?light-transition=1')
  await expect(page.locator(scene)).toHaveCount(1, { timeout: 8000 })
  const label = page.locator('#projects .section-label')
  const baseline = await label.evaluate((node) => getComputedStyle(node).color)
  await scrollToProgress(page, 0.6)
  await expect.poll(() => scale(page)).toBeGreaterThan(4.8)
  const foreground = await label.evaluate(
    (node) => getComputedStyle(node).color,
  )
  const box = (await label.boundingBox())!
  const background = await page.screenshot({
    style: '#projects .section-label { visibility: hidden }',
    clip: {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      width: 1,
      height: 1,
    },
  })
  const ratio = await page.evaluate(
    async ({ foreground, background }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${background}`
      await image.decode()
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const luminance = (channels: number[]) =>
        channels.reduce((sum, channel, index) => {
          const c = channel / 255
          const linear = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
          return sum + [0.2126, 0.7152, 0.0722][index] * linear
        }, 0)
      const ink = luminance(foreground.match(/\d+/g)!.map(Number))
      const light = luminance(
        Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3),
      )
      return (Math.max(ink, light) + 0.05) / (Math.min(ink, light) + 0.05)
    },
    { foreground, background: background.toString('base64') },
  )
  expect(ratio).toBeGreaterThanOrEqual(4.5)
  await scrollToProgress(page, 0)
  await expect(label).toHaveCSS('color', baseline)
  await page.goto('./')
  await expect(page.locator(scene)).toHaveCount(0)
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await expect(label).toHaveCSS('color', baseline)
})

test('disabling motion restores the baseline after the scene has progressed', async ({
  page,
}) => {
  await page.goto('./?light-transition=1')
  await expect(page.locator(scene)).toHaveCount(1, { timeout: 8000 })
  await scrollToProgress(page, 0.8)
  await expect.poll(() => scale(page)).toBeGreaterThan(5)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator(scene)).toHaveCount(0)
  await expect.poll(() => scale(page)).toBeCloseTo(1, 1)
  await expect(page.locator('[data-home-header]')).toBeVisible()
  await expect(page.locator('.pin-spacer')).toHaveCount(0)
})

test('missing scene target leaves the baseline usable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Element.prototype.querySelector
    Element.prototype.querySelector = function (selector: string) {
      if (this.tagName === 'MAIN' && selector === '[data-ambient-light]')
        return null
      return original.call(this, selector)
    } as typeof Element.prototype.querySelector
  })
  await page.goto('./?light-transition=1')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  await expect(page.locator(scene)).toHaveCount(0)
  await scrollToProgress(page, 0.8)
  expect(await scale(page)).toBe(1)
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
})

for (const mode of ['reduced', 'narrow'] as const) {
  test(`light preview is disabled for ${mode}`, async ({ page }) => {
    if (mode === 'reduced') await page.emulateMedia({ reducedMotion: 'reduce' })
    else await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('./?light-transition=1')
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      { timeout: 7000 },
    )
    await expect(page.locator(scene)).toHaveCount(0)
    expect(await scale(page)).toBe(1)
  })
}
