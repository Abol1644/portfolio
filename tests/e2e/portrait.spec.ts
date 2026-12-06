import { expect, test } from '@playwright/test'

test('portrait follows the cursor, replaces the photo with registered ASCII, and restores on leave', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  const frame = page.locator('[data-portrait-reveal]')
  const image = frame.locator('img')
  const art = frame.locator('[data-portrait-artwork]')
  const motion = frame.locator('[data-portrait-motion]')
  await page.mouse.move(150, 450)
  await expect
    .poll(() =>
      motion.evaluate(
        (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41,
      ),
    )
    .toBeLessThan(-5)
  await expect(image).toHaveCSS('opacity', '1')
  await expect(art).toHaveCSS('opacity', '0')

  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height })
    const point = await art.evaluate((node: SVGSVGElement) => {
      const point = new DOMPoint(512, 512).matrixTransform(node.getScreenCTM()!)
      return { x: point.x, y: point.y }
    })
    await page.mouse.move(point.x, point.y)
    await expect(frame).toHaveAttribute('data-revealing', 'true')
    await expect(image).toHaveCSS('opacity', '0.1')
    await expect(art).toHaveCSS('opacity', '1')
    await expect
      .poll(() =>
        motion.evaluate(
          (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41,
        ),
      )
      .toBeGreaterThan(0)
    const registration = await art.evaluate((node: SVGSVGElement) => {
      const image = node.parentElement!.querySelector('img')!
      const bounds = image.getBoundingClientRect()
      const scale = Math.min(
        bounds.width / image.naturalWidth,
        bounds.height / image.naturalHeight,
      )
      const expectedLeft =
        bounds.left + (bounds.width - image.naturalWidth * scale) / 2
      const expectedTop = bounds.bottom - image.naturalHeight * scale
      const ctm = node.getScreenCTM()!
      const text = node.querySelectorAll('text')[12]
      return {
        xError: ctm.e - expectedLeft,
        yError: ctm.f - expectedTop,
        scaleError: ctm.a - scale,
        columns: text.getNumberOfChars(),
        firstGlyph: text.getStartPositionOfChar(98).x / 1024,
        whitespace: getComputedStyle(text).whiteSpace,
        photoX: bounds.x,
        svgX: node.getBoundingClientRect().x,
      }
    })
    expect(Math.abs(registration.xError)).toBeLessThan(0.1)
    expect(Math.abs(registration.yError)).toBeLessThan(0.1)
    expect(Math.abs(registration.scaleError)).toBeLessThan(0.0001)
    expect(registration.columns).toBe(166)
    expect(registration.firstGlyph).toBeCloseTo(98 / 166, 2)
    expect(registration.whitespace).toBe('pre')
    expect(registration.svgX).toBeCloseTo(registration.photoX)
    // Check the actual mask center, including portrait movement. Opacity alone
    // also passes when missing coordinates leave a stationary center fallback.
    for (const cursor of [point, { x: point.x + 40, y: point.y + 120 }]) {
      await page.mouse.move(cursor.x, cursor.y)
      await expect
        .poll(() =>
          art.evaluate((node, cursor) => {
            const center = getComputedStyle(node).maskImage.match(
              /at\s+([-\d.]+)px\s+([-\d.]+)px/,
            )
            if (!center) return Infinity
            const bounds = node.getBoundingClientRect()
            return Math.hypot(
              bounds.left + Number(center[1]) - cursor.x,
              bounds.top + Number(center[2]) - cursor.y,
            )
          }, cursor),
        )
        .toBeLessThan(0.1)
    }
    await page.screenshot({
      path: `output/playwright/portrait-ascii-${width}.png`,
    })
    await page.mouse.move(10, 10)
    await expect(frame).toHaveAttribute('data-revealing', 'false')
    await expect(image).toHaveCSS('opacity', '1')
    await expect(art).toHaveCSS('opacity', '0')
  }
  await page.mouse.move(1440, 1400)
  await expect
    .poll(() =>
      motion.evaluate(
        (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41,
      ),
    )
    .toBeCloseTo(0, 1)
})

test('portrait cancels the effect on motion preference change and touch remains static', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 7000,
  })
  const frame = page.locator('[data-portrait-reveal]')
  const bounds = (await frame.boundingBox())!
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  )
  await expect(frame.locator('img')).toHaveCSS('opacity', '0.1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(frame.locator('img')).toHaveCSS('opacity', '1')
  await expect(frame).toHaveAttribute('data-revealing', 'false')
  await expect(frame.locator('[data-portrait-motion]')).toHaveCSS(
    'transform',
    'matrix(1, 0, 0, 1, 0, 0)',
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await page.mouse.move(200, 600)
  await expect(frame.locator('img')).toHaveCSS('opacity', '1')
  await expect(frame.locator('[data-portrait-artwork]')).toBeHidden()
})
