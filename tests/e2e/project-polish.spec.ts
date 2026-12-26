import { expect, test } from '@playwright/test'

function luminance(rgb: number[]) {
  return rgb
    .map((value) => value / 255)
    .map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    )
    .reduce(
      (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index],
      0,
    )
}

test('accordion turnover promptly reveals new content and clears the old content without changing pin geometry', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./#projects')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  const track = page.locator('[data-projects-track]')
  const { start, duration, height } = await track.evaluate((node) => ({
    start: node.getBoundingClientRect().top + scrollY,
    duration: parseFloat(getComputedStyle(node).paddingBottom),
    height: node.getBoundingClientRect().height,
  }))
  const first = page.locator('[data-project-panel="orbit-store"]')
  const next = page.locator('[data-project-panel="tisheh-manager"]')
  await expect(first).toHaveCSS('height', '280px')
  await page.evaluate(
    (top) => scrollTo({ top, behavior: 'instant' }),
    start + duration * 0.375,
  )
  await expect(page.locator('#projects')).toHaveAttribute(
    'data-active-project',
    'tisheh-manager',
  )
  await page.waitForTimeout(250)
  const oldOpacity = await first
    .locator('[data-project-content] > div')
    .first()
    .evaluate((node) => Number(getComputedStyle(node).opacity))
  const newOpacity = await next
    .locator('[data-project-content] > div')
    .first()
    .evaluate((node) => Number(getComputedStyle(node).opacity))
  expect(oldOpacity).toBeLessThan(0.05)
  expect(newOpacity).toBeGreaterThan(0.85)
  expect(
    await track.evaluate((node) => node.getBoundingClientRect().height),
  ).toBe(height)
  const total = await page
    .locator('[data-project-panel]')
    .evaluateAll((nodes) =>
      nodes.reduce((sum, node) => sum + node.getBoundingClientRect().height, 0),
    )
  expect(total).toBeCloseTo(280, 0)
})

test('project-sized carousel frames preserve image proportions without a letterbox-sized shadow', async ({
  page,
}) => {
  await page.goto('http://localhost:3100/')
  await page.addStyleTag({ content: '.gallery { width:570px; height:236px; }' })
  const image = page.getByRole('img', { name: 'Abstract test fixture 1' })
  await expect(image).toBeVisible()
  const geometry = await image.evaluate((node: HTMLImageElement) => ({
    rect: node.getBoundingClientRect().toJSON(),
    width: node.naturalWidth,
    height: node.naturalHeight,
    stage: node
      .closest('[data-project-carousel]')!
      .getBoundingClientRect()
      .toJSON(),
  }))
  expect(geometry.rect.width / geometry.rect.height).toBeCloseTo(
    geometry.width / geometry.height,
    2,
  )
  expect(geometry.rect.x).toBeGreaterThan(geometry.stage.x)
  expect(geometry.rect.right).toBeLessThan(geometry.stage.right)
  await page.getByRole('button', { name: 'Next image' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
    'data-selected-slide',
    '1',
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
    'data-selected-slide',
    '0',
  )
})

test('scroll cue and project numbers retain contrast on both sides of the environment crossover', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  const start = await page
    .locator('[data-projects-track]')
    .evaluate((node) => node.getBoundingClientRect().top + scrollY)
  const duration = await page
    .locator('[data-projects-track]')
    .evaluate((node) => parseFloat(getComputedStyle(node).paddingBottom))
  for (const [position, selector] of [
    [400, '#home > a'],
    [680, '#home > a'],
    [690, '#home > a'],
    [start + duration + 130, '#projects [class*="number"]'],
    [start + duration + 140, '#projects [class*="number"]'],
  ] as const) {
    await page.evaluate(
      (top) => scrollTo({ top, behavior: 'instant' }),
      position,
    )
    // Let ScrollTrigger render before sampling the foreground and composited background.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    )
    const node = page.locator(selector).first()
    const sample = await node.evaluate((element: HTMLElement) => {
      const rect = element.getBoundingClientRect()
      const color = getComputedStyle(element).color
      const style = element.getAttribute('style')
      element.style.color = 'transparent'
      return {
        x: rect.x + rect.width / 2,
        y: rect.y + rect.height / 2,
        color,
        style,
      }
    })
    expect(sample.y).toBeGreaterThan(0)
    expect(sample.y).toBeLessThan(900)
    const png = (await page.screenshot()).toString('base64')
    const background = await page.evaluate(
      async ({ png, sample }) => {
        const image = new Image()
        image.src = `data:image/png;base64,${png}`
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const context = canvas.getContext('2d')!
        context.drawImage(image, 0, 0)
        return Array.from(
          context.getImageData(sample.x, sample.y, 1, 1).data,
        ).slice(0, 3)
      },
      { png, sample },
    )
    await node.evaluate((element, style) => {
      if (style === null) element.removeAttribute('style')
      else element.setAttribute('style', style)
    }, sample.style)
    const foreground = sample.color
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
    const a = luminance(foreground),
      b = luminance(background)
    expect(
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    ).toBeGreaterThanOrEqual(4.5)
  }
})

test('favicon is explicitly declared and loads on Home and the existing project route', async ({
  page,
  request,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  for (const path of ['./', './projects/orbit-store/']) {
    await page.goto(path)
    const href = await page.locator('link[rel="icon"]').getAttribute('href')
    expect(href).toMatch(/\/icon\.svg(?:\?|$)/)
    const response = await request.get(new URL(href!, page.url()).href)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/svg+xml')
  }
  expect(errors).toEqual([])
})

test('manual accordion follows Enter, Space and Tab order with inactive content excluded', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#projects')
  const first = page.getByRole('button', { name: /Orbit Store/ })
  const next = page.getByRole('button', { name: /Tisheh Manager/ })
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'View Project — Orbit Store' }),
  ).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(first).toBeFocused()
  await page.keyboard.press('Space')
  await expect(first).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('Tab')
  await expect(next).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(next).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'View Project — Tisheh Manager' }),
  ).toBeFocused()
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(1)
})
