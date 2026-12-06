import { expect, test } from '@playwright/test'

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`local typography loads and preserves the intro at ${viewport.width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(viewport)
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      { timeout: 9000 },
    )
    const title = page.getByRole('heading', { name: /Abolfazl Bagheri/i })
    await expect(title).toBeVisible()
    const fonts = await page.evaluate(async () => {
      const heading = document.querySelector<HTMLElement>('[data-intro-name]')!
      const display = getComputedStyle(heading)
      const body = getComputedStyle(document.body)
      const displayFamily = display.fontFamily.split(',')[0]
      const bodyFamily = body.fontFamily.split(',')[0]
      const faces = await Promise.all([
        document.fonts.load(`italic 400 96px ${displayFamily}`),
        document.fonts.load(`normal 400 96px ${displayFamily}`),
        document.fonts.load(`normal 400 16px ${bodyFamily}`),
        document.fonts.load(`italic 400 16px ${bodyFamily}`),
      ])
      return {
        display: display.fontFamily,
        body: body.fontFamily,
        style: display.fontStyle,
        optical: display.fontOpticalSizing,
        faces: faces.map(
          (items) =>
            items.length > 0 && items.every((font) => font.status === 'loaded'),
        ),
      }
    })
    expect(fonts.display).toMatch(/bodoni/i)
    expect(fonts.body).toMatch(/geist/i)
    expect(fonts.style).toBe('italic')
    expect(fonts.optical).toBe('auto')
    expect(fonts.faces).toEqual([true, true, true, true])
    expect(
      await page.locator('[data-intro-name] .intro-name-word-mask').count(),
    ).toBe(0)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(viewport.width)
    await page.screenshot({
      path: testInfo.outputPath(`typography-${viewport.width}.png`),
    })
  })
}

test('SplitText waits for fonts, keeps name overhangs visible and splits copy by word', async ({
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
  const words = page.locator('[data-intro-name] .intro-name-word')
  await expect(words).toHaveCount(2)
  await expect(page.locator('[data-intro-name] .intro-name-char')).toHaveCount(
    15,
  )
  for (const word of await words.all()) {
    await expect(word).toHaveCSS('overflow', 'visible')
  }
  await expect(
    page.locator('[data-intro-description] .intro-copy-word'),
  ).toHaveCount(14)
  await expect(page.locator('.intro-copy-word > span')).toHaveCount(0)
  const character = page.locator('.intro-name-char').last()
  const copyWord = page.locator('.intro-copy-word').last()
  for (const token of [character, copyWord]) {
    await expect(token).toHaveCSS('display', 'inline-block')
    const position = await token.evaluate((node) => {
      const style = getComputedStyle(node)
      return {
        y: new DOMMatrixReadOnly(style.transform).m42,
        blur: style.filter,
        opacity: Number(style.opacity),
      }
    })
    expect(position.y).toBeLessThan(0)
    expect(position.blur).toMatch(/blur\(/)
    expect(position.opacity).toBe(0)
  }
  await expect(
    page.getByRole('heading', { name: /Abolfazl Bagheri/i }),
  ).toHaveCount(1)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 6000,
  })
  await expect(words).toHaveCount(0)
})
