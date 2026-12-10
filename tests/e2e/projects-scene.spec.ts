import { expect, test, type Page } from '@playwright/test'

const desktop = { width: 1440, height: 900 }
const green = [3, 195, 154]
const originalBackground = [7, 16, 23]
const projects = [
  'orbit-store',
  'tisheh-manager',
  'janatahrir',
  'codex-cos-team',
]
const trackSelector = '[data-projects-track]'
const glowSelector = '[data-ambient-light]'
const surfaceSelector = '[data-projects-surface]'

function scrollTo(page: Page, top: number) {
  return page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: 'instant' }),
    top,
  )
}

async function openDesktopProjects(page: Page) {
  await page.setViewportSize(desktop)
  await page.goto('./')
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  return page.locator(trackSelector).evaluate((track) => ({
    start: track.getBoundingClientRect().top + window.scrollY,
    duration: Number.parseFloat(getComputedStyle(track).paddingBottom),
  }))
}

async function sampleBackground(page: Page) {
  // Sample the scene palette separately from its decorative pixel overlay.
  const hidePixels = await page.addStyleTag({
    content: '[data-home-pixels] { visibility: hidden !important; }',
  })
  let screenshot: Buffer
  try {
    screenshot = await page.screenshot()
  } finally {
    await hidePixels.evaluate((style) => style.remove())
  }
  return page.evaluate(async (png) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    return [
      [5, 5],
      [image.width - 6, 5],
      [5, image.height - 90],
      [image.width - 6, image.height - 6],
      [image.width / 2, image.height - 6],
    ].map(([x, y]) =>
      Array.from(context.getImageData(x, y, 1, 1).data).slice(0, 3),
    )
  }, screenshot.toString('base64'))
}

test('pixel background animates alongside the project pin and respects reduced motion', async ({
  page,
}) => {
  const { start, duration } = await openDesktopProjects(page)
  const canvas = page.locator('[data-home-pixels]')
  const frame = () =>
    canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL())
  await scrollTo(page, start + duration * 0.35)
  await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')
  await expect(canvas).toHaveCSS('pointer-events', 'none')
  const first = await frame()
  await expect.poll(frame).not.toBe(first)
  expect(
    await canvas.evaluate((element) => {
      const node = element as HTMLCanvasElement
      const { data } = node
        .getContext('2d')!
        .getImageData(0, 0, node.width, node.height)
      return data.some((value, index) => index % 4 === 3 && value > 0)
    }),
  ).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('#projects')).toHaveCSS('position', 'relative')
  const still = await frame()
  await page.waitForTimeout(200)
  expect(await frame()).toBe(still)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await scrollTo(page, start + duration * 0.6)
  await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')
  const resumed = await frame()
  await expect.poll(frame).not.toBe(resumed)
})

test('the glow hands off to viewport green and the heading and rows reveal in order', async ({
  page,
}) => {
  const { start } = await openDesktopProjects(page)
  const glow = page.locator(glowSelector)
  const surface = page.locator(surfaceSelector)
  const reveals = page.locator('[data-projects-reveal]')
  await expect(glow).toHaveCSS('--light-scale', '1')
  await scrollTo(page, start * 0.62)
  await expect
    .poll(async () =>
      Number(
        await glow.evaluate((node) =>
          getComputedStyle(node).getPropertyValue('--light-scale'),
        ),
      ),
    )
    .toBeGreaterThan(2)
  await expect(surface).toHaveCSS('opacity', '0')
  await expect(reveals.first()).toHaveCSS('opacity', '0')

  await scrollTo(page, start * 0.918)
  await expect(surface).toHaveCSS('opacity', '1')
  await expect(reveals.first()).toHaveCSS('opacity', '1')
  const partial = await reveals.evaluateAll((elements) =>
    elements.map((element) => Number(getComputedStyle(element).opacity)),
  )
  expect(partial[1]).toBe(1)
  expect(partial[2]).toBeGreaterThan(partial[3])
  expect(partial[3]).toBeGreaterThan(0)
  expect(partial[4]).toBe(0)
  expect(await sampleBackground(page)).toEqual(Array(5).fill(green))

  await scrollTo(page, start + 1)
  await expect(reveals.last()).toHaveCSS('opacity', '1')
  await expect(reveals.last()).toHaveCSS('color', 'rgb(0, 0, 0)')
  await scrollTo(page, 0)
  await expect(surface).toHaveCSS('opacity', '0')
  await expect(glow).toHaveCSS('--light-scale', '1')
  await expect(glow).toBeVisible()
  await expect(reveals.last()).toHaveCSS('opacity', '0')
  await expect(page.locator('[data-home-header]')).toBeInViewport()
})

test('four equal segments pin and release continuously in either direction', async ({
  page,
}) => {
  const { start, duration } = await openDesktopProjects(page)
  const section = page.locator('#projects')
  const surface = page.locator(surfaceSelector)
  const end = start + duration
  const projectPosition = (index: number) =>
    start + ((index + 0.5) * duration) / projects.length

  for (const [index, slug] of projects.entries()) {
    await scrollTo(page, projectPosition(index))
    await expect(section).toHaveAttribute('data-active-project', slug)
    await expect(section).toHaveCSS('position', 'fixed')
    expect((await section.boundingBox())!.y).toBeCloseTo(0)
  }

  await scrollTo(page, end - 2)
  await expect(section).toHaveCSS('position', 'fixed')
  await scrollTo(page, end + 2)
  await expect(section).toHaveCSS('position', 'relative')
  await expect(section).toHaveAttribute('data-active-project', 'codex-cos-team')
  expect((await section.boundingBox())!.y).toBeCloseTo(-2)
  await scrollTo(page, end + 200)
  await expect
    .poll(async () =>
      Number(await surface.evaluate((node) => getComputedStyle(node).opacity)),
    )
    .toBeLessThan(0.6)
  await scrollTo(page, 100000)
  await expect(surface).toHaveCSS('opacity', '0')
  await expect(page.locator('#about h2')).toHaveCSS(
    'color',
    'rgb(245, 246, 244)',
  )
  expect(await sampleBackground(page)).toEqual(
    Array(5).fill(originalBackground),
  )

  for (const [index, slug] of [...projects.entries()].reverse()) {
    await scrollTo(page, projectPosition(index))
    await expect(section).toHaveAttribute('data-active-project', slug)
    await expect(section).toHaveCSS('position', 'fixed')
  }
  await scrollTo(page, start - 2)
  await expect(section).toHaveCSS('position', 'relative')
  expect((await section.boundingBox())!.y).toBeCloseTo(2)
  await expect(section).not.toHaveAttribute('data-active-project', /.*/)
})

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 550 },
]) {
  test(`Projects are static and linked at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('./#projects')
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
    await expect(page.locator('main')).not.toHaveAttribute(
      'data-projects-scene',
      /.*/,
    )
    await expect(page.locator('#projects')).toHaveCSS(
      'background-color',
      'rgb(3, 195, 154)',
    )
    await expect(page.locator(trackSelector)).toHaveCSS('padding-bottom', '0px')
    await page.getByRole('button', { name: /Codex CoS Team/ }).click()
    await expect(
      page.getByRole('link', { name: /Codex CoS Team/ }),
    ).toHaveAttribute('href', /\/projects\/codex-cos-team\/$/)
  })
}

test('motion changes remove and rebuild the pin without leaving stale styles', async ({
  page,
}) => {
  const { start, duration } = await openDesktopProjects(page)
  const section = page.locator('#projects')
  await scrollTo(page, start + duration / 2)
  await expect(section).toHaveAttribute('data-active-project', 'janatahrir')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator(trackSelector)).not.toHaveClass(/pin-spacer/)
  await expect(section).not.toHaveAttribute('data-active-project', /.*/)
  await expect(section).toHaveCSS('background-color', 'rgb(3, 195, 154)')
  await expect(page.locator(glowSelector)).toHaveCSS('--light-scale', '1')
  await expect(page.locator(glowSelector)).toBeVisible()
  await expect(page.locator(surfaceSelector)).toHaveCSS('opacity', '0')
  await expect(page.locator('[data-projects-reveal]').last()).toHaveCSS(
    'opacity',
    '1',
  )

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await scrollTo(page, start + duration * 0.9)
  await expect(section).toHaveAttribute('data-active-project', 'codex-cos-team')
  await page.setViewportSize({ width: desktop.width, height: 550 })
  await expect(page.locator(trackSelector)).not.toHaveClass(/pin-spacer/)
  await expect(section).toHaveCSS('position', 'relative')
})

test('direct Projects and About anchors reach the right scene', async ({
  page,
}) => {
  await page.setViewportSize(desktop)
  await page.goto('./#projects')
  await expect(page.locator('#projects')).toHaveAttribute(
    'data-active-project',
    'orbit-store',
  )

  await page.goto('./#about')
  await expect(page.locator('#about h2')).toBeInViewport({ ratio: 1 })
  await expect(page.locator(surfaceSelector)).toHaveCSS('opacity', '0')
  await page.reload()
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await expect(page.locator('#about h2')).toBeInViewport({ ratio: 1 })
  await expect(page.locator(surfaceSelector)).toHaveCSS('opacity', '0')
})
