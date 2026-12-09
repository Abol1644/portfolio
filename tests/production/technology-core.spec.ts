import { expect, test, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const evidence = 'test-results/technology-core-stage02'
const orbitIds = ['design', 'engineering', 'workflow']
const section = '#technology-core'
const system = `${section} [data-motion]`
const node = (id: string) => `${section} [data-orbit] [data-technology="${id}"]`
const note = '#technology-inspection strong'

function groundFrame(page: Page) {
  return page
    .locator(`${section} canvas`)
    .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
}

async function openToolkit(page: Page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height })
  await page.goto('./#technology-core')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 15000,
  })
  await expect(
    page.getByRole('button', { name: 'Pause motion', exact: true }),
  ).toBeEnabled()
  await page
    .locator(`${section} [data-orbital-diagram]`)
    .scrollIntoViewIfNeeded()
  await expect(page.locator('[data-projects-surface]')).toHaveCSS(
    'opacity',
    '0',
  )
  if (width > 600)
    await expect(page.locator(system)).toHaveAttribute('data-motion', 'running')
}

async function positions(page: Page) {
  return page.locator(`${section} [data-orbit]`).evaluateAll((carriers) =>
    carriers.map((carrier) => {
      const target = carrier.querySelector('button')!.getBoundingClientRect()
      const diagram = carrier.parentElement!.getBoundingClientRect()
      const matrix = new DOMMatrixReadOnly(getComputedStyle(carrier).transform)
      const upright = new DOMMatrixReadOnly(
        getComputedStyle(carrier.querySelector('[data-upright]')!).transform,
      )
      const combined = matrix.multiply(upright)
      return {
        x: target.x + target.width / 2 - (diagram.x + diagram.width / 2),
        y: target.y + target.height / 2 - (diagram.y + diagram.height / 2),
        angle: Math.atan2(matrix.b, matrix.a),
        upright: [combined.a, combined.b, combined.c, combined.d],
      }
    }),
  )
}

async function movement(page: Page, wait = 500) {
  const before = await positions(page)
  await page.waitForTimeout(wait)
  const after = await positions(page)
  return after.map((position, index) =>
    Math.hypot(position.x - before[index].x, position.y - before[index].y),
  )
}

async function expectMotion(page: Page, running: boolean[]) {
  const distances = await movement(page)
  for (const [index, isRunning] of running.entries()) {
    if (isRunning) expect(distances[index], orbitIds[index]).toBeGreaterThan(1)
    else expect(distances[index], orbitIds[index]).toBeLessThan(0.25)
  }
}

test('three circular rings move independently with upright marks and composable pauses', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`)
  })
  await openToolkit(page)
  await expect(page.locator(`${section} [data-orbit-path]`)).toHaveCount(3)
  expect(
    await page
      .locator(`${section} [data-orbit-path]`)
      .evaluateAll((paths) =>
        paths.map((path) => [
          path.tagName,
          path.getAttribute('cx'),
          path.getAttribute('cy'),
          path.getAttribute('r'),
        ]),
      ),
  ).toEqual([
    ['circle', '280', '280', '72'],
    ['circle', '280', '280', '152'],
    ['circle', '280', '280', '232'],
  ])
  for (const [orbit, names] of Object.entries({
    design: [
      'Figma',
      'Adobe Photoshop',
      'Adobe Illustrator',
      'Adobe After Effects',
      'Adobe Premiere Pro',
    ],
    engineering: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'TypeScript',
      'React',
      'Next.js',
      'Vite',
      'Material UI',
      'HeroUI',
      'Zustand',
      'TanStack Query',
      'Supabase',
    ],
    workflow: [
      'GSAP + ScrollTrigger',
      'SVG',
      'OpenCode',
      'WebGL / GLSL',
      'Git',
      'GitHub',
      'Codex',
      'Claude',
      'Vitest',
      'Playwright',
    ],
  })) {
    const buttons = page.locator(`[data-orbit="${orbit}"] button`)
    await expect(buttons).toHaveCount(names.length)
    expect(
      await buttons.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('aria-label')),
      ),
    ).toEqual(names)
  }
  const logos = page.locator('[data-orbit] img')
  await expect(logos).toHaveCount(26)
  const monogram = page.locator('[data-core-logo]')
  await expect(monogram).toHaveAttribute('src', '/portfolio/icon.svg')
  const center = await monogram.evaluate((image: HTMLImageElement) => {
    const diagram = image
      .closest('[data-orbital-diagram]')!
      .getBoundingClientRect()
    const logo = image.getBoundingClientRect()
    return {
      loaded: image.complete && image.naturalWidth > 0,
      x: logo.left + logo.width / 2 - (diagram.left + diagram.width / 2),
      y: logo.top + logo.height / 2 - (diagram.top + diagram.height / 2),
    }
  })
  expect(center.loaded).toBe(true)
  expect(Math.hypot(center.x, center.y)).toBeLessThan(1)
  await expect(page.locator(`${section} details`)).toBeHidden()
  expect(
    await logos.evaluateAll((images: HTMLImageElement[]) =>
      images.every(
        (image) =>
          new URL(image.src).pathname.startsWith(
            '/portfolio/images/technologies/',
          ) &&
          image.complete &&
          image.naturalWidth > 0,
      ),
    ),
  ).toBe(true)
  const before = await positions(page)
  await expectMotion(page, [true, true, true])
  const after = await positions(page)
  expect(after[0].angle).toBeGreaterThan(before[0].angle)
  expect(after[1].angle).toBeLessThan(before[1].angle)
  expect(after[2].angle).toBeGreaterThan(before[2].angle)
  for (const position of after)
    position.upright.forEach((value, index) =>
      expect(value).toBeCloseTo(index === 0 || index === 3 ? 1 : 0, 3),
    )
  await expect(page.locator('[data-orbit-path]').last()).toHaveCSS(
    'opacity',
    '1',
  )
  await mkdir(evidence, { recursive: true })
  await page
    .locator(section)
    .screenshot({ path: join(evidence, 'desktop-idle.png') })

  await page.locator(node('figma')).hover({ force: true })
  await expect(page.locator('#technology-inspection strong')).toHaveText(
    'Figma',
  )
  await expectMotion(page, [false, true, true])
  await page
    .locator(section)
    .screenshot({ path: join(evidence, 'desktop-technology-hover.png') })
  // Keyboard focus is an independent reason: leaving the hover must not release it.
  await page.keyboard.press('Tab')
  await page.locator(node('figma')).focus()
  await page.mouse.move(5, 5)
  await expectMotion(page, [false, true, true])
  await expect(page.locator(node('figma'))).toBeFocused()
  await page.locator(node('react')).hover({ force: true })
  await expectMotion(page, [false, false, true])
  await page.mouse.move(5, 5)
  await expectMotion(page, [false, true, true])
  await page.keyboard.press('Tab')
  await expect(page.locator(node('photoshop'))).toBeFocused()
  await expectMotion(page, [false, true, true])
  for (const id of ['illustrator', 'after-effects', 'premiere-pro', 'html5']) {
    await page.keyboard.press('Tab')
    await expect(page.locator(node(id))).toBeFocused()
  }
  await expectMotion(page, [true, false, true])

  await page.getByRole('button', { name: 'Pause motion', exact: true }).click()
  const pulseState = await page
    .locator('[data-core-energy]')
    .evaluate((element) => [
      getComputedStyle(element).transform,
      getComputedStyle(element).opacity,
    ])
  const pausedGround = await groundFrame(page)
  await expectMotion(page, [false, false, false])
  expect(await groundFrame(page)).toBe(pausedGround)
  expect(
    await page
      .locator('[data-core-energy]')
      .evaluate((element) => [
        getComputedStyle(element).transform,
        getComputedStyle(element).opacity,
      ]),
  ).toEqual(pulseState)
  const frozen = await positions(page)
  await page.locator(node('git')).hover({ force: true })
  await page.mouse.move(5, 5)
  await expectMotion(page, [false, false, false])
  const current = await positions(page)
  current.forEach((position, index) =>
    expect(position.angle).toBeCloseTo(frozen[index].angle, 5),
  )
  // On resume, movement is small and continuous rather than resetting to angle zero.
  await page.getByRole('button', { name: 'Resume motion', exact: true }).click()
  const resumed = await positions(page)
  resumed.forEach((position, index) =>
    expect(
      Math.abs(
        Math.atan2(
          Math.sin(position.angle - frozen[index].angle),
          Math.cos(position.angle - frozen[index].angle),
        ),
      ),
    ).toBeLessThan(0.08),
  )
  await expectMotion(page, [true, true, true])
  // Mouse clicks do not create a sticky touch-selection pause.
  await page.locator(node('figma')).click({ force: true })
  await page.mouse.move(5, 5)
  await expectMotion(page, [true, true, true])
  expect(errors).toEqual([])
})

test('pixel halo follows the pointer, magnetic marks keep their hit area, and the Live Note resolves to the latest inspection', async ({
  page,
}) => {
  await openToolkit(page, 1920, 1080)
  expect((await page.locator(section).boundingBox())?.width).toBe(1500)
  await mkdir(evidence, { recursive: true })
  const diagram = page.locator('[data-orbital-diagram]')
  const rect = (await diagram.boundingBox())!
  const canvas = diagram.locator('canvas')
  const sample = (point: { x: number; y: number }, center = false) =>
    canvas.evaluate(
      (surface: HTMLCanvasElement, { x, y, center }) => {
        const ratio = surface.width / surface.clientWidth
        const radius = surface.clientWidth * 0.1
        const data = surface
          .getContext('2d')!
          .getImageData(0, 0, surface.width, surface.height).data
        let total = 0
        let count = 0
        for (let index = 0; index < data.length / 4; index++) {
          const distance = Math.hypot(
            (index % surface.width) / ratio - x,
            Math.floor(index / surface.width) / ratio - y,
          )
          const alpha = data[index * 4 + 3]
          if (
            (center ? distance < 20 : Math.abs(distance - radius) < 6) &&
            alpha
          ) {
            total += alpha
            count++
          }
        }
        return total / count
      },
      { ...point, center },
    )
  const firstFrame = await groundFrame(page)
  await expect.poll(() => groundFrame(page)).not.toBe(firstFrame)
  const left = { x: 154, y: 180 }
  const right = { x: 394, y: 194 }
  const idle = await sample(left)
  await page.mouse.move(rect.x + left.x, rect.y + left.y)
  await expect.poll(() => sample(left)).toBeGreaterThan(idle + 35)
  await page
    .locator(section)
    .screenshot({ path: join(evidence, 'desktop-halo.png') })
  await page.mouse.move(rect.x + right.x, rect.y + right.y, { steps: 12 })
  await expect
    .poll(async () => (await sample(right)) - (await sample(left)))
    .toBeGreaterThan(35)

  const categories = page.getByRole('group', { name: 'Technology categories' })
  const engineering = categories.getByRole('button', { name: 'Engineering' })
  await categories.getByRole('button', { name: 'Design' }).hover()
  await expect(page.locator(note)).toHaveText('Design')
  await engineering.click()
  await expect(page.locator(note)).toHaveText('Engineering')
  await categories.getByRole('button', { name: 'Motion & Workflow' }).hover()
  await expect(page.locator(note)).toHaveText('Motion & Workflow')
  await page
    .locator(section)
    .screenshot({ path: join(evidence, 'category-inspection.png') })
  await page.mouse.move(5, 5)
  await expect(page.locator(note)).toHaveText('Engineering')

  const figma = page.locator(node('figma'))
  const target = (await figma.boundingBox())!
  const pixel = {
    x: target.x + target.width / 2 - rect.x,
    y: target.y + target.height / 2 - rect.y,
  }
  const idleCenter = await sample(pixel, true)
  await figma.hover({ force: true })
  await expect(page.locator(note)).toHaveText('Figma')
  await expect.poll(() => sample(pixel, true)).toBeGreaterThan(idleCenter + 10)
  const hit = (await figma.boundingBox())!
  const visual = figma.locator('[data-node-visual]')
  await page.mouse.move(hit.x + hit.width / 2 + 17, hit.y + hit.height / 2 + 2)
  await expect
    .poll(async () => (await visual.boundingBox())!.x - hit.x)
    .toBeGreaterThan(3)
  expect((await visual.boundingBox())!.x - hit.x).toBeLessThan(7.5)
  expect((await figma.boundingBox())!.x).toBeCloseTo(hit.x, 1)
  await expectMotion(page, [false, true, true])
  await page.mouse.move(5, 5)
  await expect
    .poll(async () =>
      Math.abs(
        (await visual.boundingBox())!.x - (await figma.boundingBox())!.x,
      ),
    )
    .toBeLessThan(0.5)

  await page.keyboard.press('Tab')
  await page.locator(node('claude')).focus()
  await page.locator(node('opencode')).focus()
  await expect(page.locator(note)).toHaveText('OpenCode')
  await expect(
    page
      .getByRole('status', { includeHidden: true })
      .filter({ hasText: 'OpenCode.' }),
  ).toHaveCount(1)
  await page.locator(`${section} h2`).click()
  await expect(page.locator(note)).toHaveText('Engineering')

  await openToolkit(page, 820, 1024)
  await page.locator(section).screenshot({ path: join(evidence, 'tablet.png') })
})

test('motion suspends offscreen, preserves manual pause and handles live reduced-motion changes', async ({
  page,
}) => {
  await openToolkit(page)
  await page.getByRole('button', { name: 'Pause motion', exact: true }).click()
  const frozen = await positions(page)
  await page.locator('#home').scrollIntoViewIfNeeded()
  await expect(page.locator(system)).toHaveAttribute('data-motion', 'suspended')
  await page
    .locator(`${section} [data-orbital-diagram]`)
    .scrollIntoViewIfNeeded()
  await expectMotion(page, [false, false, false])
  expect((await positions(page)).map((value) => value.angle)).toEqual(
    frozen.map((value) => value.angle),
  )
  await page.getByRole('button', { name: 'Resume motion', exact: true }).click()
  await expectMotion(page, [true, true, true])
  await page.locator('#home').scrollIntoViewIfNeeded()
  await expect(page.locator(system)).toHaveAttribute('data-motion', 'suspended')
  const offscreen = (await positions(page)).map((value) => value.angle)
  const stillGround = await groundFrame(page)
  await page.waitForTimeout(500)
  expect((await positions(page)).map((value) => value.angle)).toEqual(offscreen)
  expect(await groundFrame(page)).toBe(stillGround)
  await page
    .locator(`${section} [data-orbital-diagram]`)
    .scrollIntoViewIfNeeded()
  await expectMotion(page, [true, true, true])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expectMotion(page, [false, false, false])
  const pulse = page.locator('[data-core-energy]')
  await expect(pulse).toHaveCSS('opacity', '1')
  await page.keyboard.press('Tab')
  await page.locator(node('react')).focus()
  await expect(page.locator('#technology-inspection strong')).toHaveText(
    'React',
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expectMotion(page, [true, false, true])
})

test('document visibility suspension cannot override a manual pause', async ({
  page,
  context,
}) => {
  await openToolkit(page)
  // Chromium headless may keep all tabs visible. Use real tab visibility when
  // supported, otherwise explicitly emulate the Page Visibility API, not motion state.
  const background = await context.newPage()
  await background.goto('about:blank')
  await background.bringToFront()
  const realHidden = await page.evaluate(() => document.hidden)
  if (!realHidden)
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        get: () => true,
      })
      document.dispatchEvent(new Event('visibilitychange'))
    })
  test.info().annotations.push({
    type: 'visibility-coverage',
    description: realHidden
      ? 'Real background tab'
      : 'Headless Page Visibility API emulation',
  })
  await expect(page.locator(system)).toHaveAttribute('data-motion', 'suspended')
  const hiddenGround = await groundFrame(page)
  await expectMotion(page, [false, false, false])
  expect(await groundFrame(page)).toBe(hiddenGround)
  await page.bringToFront()
  if (!realHidden)
    await page.evaluate(() => {
      delete (document as unknown as { hidden?: boolean }).hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
  await expectMotion(page, [true, true, true])
  await page.getByRole('button', { name: 'Pause motion', exact: true }).click()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
    delete (document as unknown as { hidden?: boolean }).hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expectMotion(page, [false, false, false])
  await expect(
    page.getByRole('button', { name: 'Resume motion', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await background.close()
})

test('touch inspection toggles only its ring, can change rings and can be dismissed', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 900, height: 1000 },
  })
  const page = await context.newPage()
  await page.goto(`${baseURL}#technology-core`)
  await expect(
    page.getByRole('button', { name: 'Pause motion', exact: true }),
  ).toBeEnabled()
  await expect(page.locator('main')).not.toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await page.locator('[data-orbital-diagram]').scrollIntoViewIfNeeded()
  await expect(page.locator(system)).toHaveAttribute('data-motion', 'running')
  await page.locator(node('figma')).tap({ force: true })
  await expect(page.locator('#technology-inspection strong')).toHaveText(
    'Figma',
  )
  await expectMotion(page, [false, true, true])
  await page.locator(node('figma')).tap({ force: true })
  await expectMotion(page, [true, true, true])
  await page.locator(node('react')).tap({ force: true })
  await expectMotion(page, [true, false, true])
  await page
    .getByRole('button', { name: 'Dismiss inspection' })
    .tap({ force: true })
  await expectMotion(page, [true, true, true])
  await context.close()
})

test('compact layouts retain readable content, touch inspection and full-size controls', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto(`${baseURL}#technology-core`)
  const inspect = page
    .getByRole('group', { name: 'Design', exact: true })
    .getByRole('button', { name: 'Figma', exact: true })
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 15000,
  })
  await expect(inspect).toBeEnabled()
  await inspect.tap({ force: true })
  await expect(page.locator('#technology-inspection strong')).toHaveText(
    'Figma',
  )
  expect((await inspect.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await expect(page.locator(system)).toHaveAttribute('data-motion', 'suspended')
  await expectMotion(page, [false, false, false])
  await inspect.tap({ force: true })
  await expect(inspect).toHaveAttribute('aria-pressed', 'false')
  await page.locator(`${section} h2`).scrollIntoViewIfNeeded()
  await mkdir(evidence, { recursive: true })
  await page
    .locator(section)
    .screenshot({ path: join(evidence, 'mobile-idle.png') })
  await page.getByRole('button', { name: 'Motion & Workflow' }).tap()
  await expect(
    page.getByRole('button', { name: 'Claude', exact: true }),
  ).toHaveCount(1)
  await page.getByRole('button', { name: 'Claude', exact: true }).tap()
  await expect(page.locator(note)).toHaveText('Claude')
  await expect(
    page.locator('#technology-inspection > [aria-hidden]'),
  ).toHaveCSS('opacity', '1')
  await page
    .locator(section)
    .screenshot({ path: join(evidence, 'mobile-technology-inspection.png') })
  await context.close()
})

test('responsive geometry prevents collisions, clipping and overflow in LTR and RTL', async ({
  page,
}) => {
  await openToolkit(page)
  await page.getByRole('button', { name: 'Pause motion', exact: true }).click()
  // Static compact positions plus full-size radial-clearance bounds cover
  // collisions; actual time-based rotation is checked above.
  for (const width of [320, 390, 600, 601, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.locator('[data-orbital-diagram]').scrollIntoViewIfNeeded()
    for (const dir of ['ltr', 'rtl']) {
      await page
        .locator(section)
        .evaluate((element, value) => element.setAttribute('dir', value), dir)
      const geometry = await page
        .locator('[data-orbital-diagram]')
        .evaluate((diagram) => {
          const outer = diagram.getBoundingClientRect()
          const carriers = diagram.querySelectorAll('[data-orbit]')
          const buttons = Array.from(diagram.querySelectorAll('button')).map(
            (button) => {
              const box = button.getBoundingClientRect()
              return {
                left: box.left,
                right: box.right,
                top: box.top,
                bottom: box.bottom,
              }
            },
          )
          return {
            radii: Array.from(diagram.querySelectorAll('circle')).map(
              (circle, index) => ({
                radius: (Number(circle.getAttribute('r')) * outer.width) / 560,
                count: carriers[index].querySelectorAll('button').length,
              }),
            ),
            diagonal: Math.hypot(
              buttons[0].right - buttons[0].left,
              buttons[0].bottom - buttons[0].top,
            ),
            outer: {
              left: outer.left,
              right: outer.right,
              top: outer.top,
              bottom: outer.bottom,
            },
            buttons,
            overflow: document.documentElement.scrollWidth > innerWidth,
          }
        })
      expect(geometry.overflow).toBe(false)
      if (width > 600) {
        // Radial clearance proves separation even when adjacent independent
        // rings align at any angle; the chord bound covers neighboring targets.
        geometry.radii
          .slice(1)
          .forEach(({ radius }, index) =>
            expect(radius - geometry.radii[index].radius).toBeGreaterThan(
              geometry.diagonal + 8,
            ),
          )
        for (const { radius, count } of geometry.radii)
          expect(2 * radius * Math.sin(Math.PI / count)).toBeGreaterThan(
            geometry.diagonal + 8,
          )
      }
      for (const [index, box] of geometry.buttons.entries()) {
        expect(box.left).toBeGreaterThanOrEqual(geometry.outer.left)
        expect(box.right).toBeLessThanOrEqual(geometry.outer.right)
        expect(box.top).toBeGreaterThanOrEqual(geometry.outer.top)
        expect(box.bottom).toBeLessThanOrEqual(geometry.outer.bottom)
        for (const other of geometry.buttons.slice(index + 1))
          expect(
            box.right <= other.left ||
              other.right <= box.left ||
              box.bottom <= other.top ||
              other.bottom <= box.top,
          ).toBe(true)
      }
    }
  }
})

test('reduced motion and no JavaScript expose every server-rendered technology description', async ({
  browser,
  baseURL,
}) => {
  for (const mode of ['reduced', 'no-js', 'blocked-js'] as const) {
    const context = await browser.newContext({
      javaScriptEnabled: mode !== 'no-js',
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
      viewport: { width: 1440, height: 900 },
    })
    const page = await context.newPage()
    if (mode === 'blocked-js')
      await page.route(/\/_next\/.*\.js(?:\?.*)?$/, (route) => route.abort())
    await page.goto(`${baseURL}#technology-core`, {
      waitUntil: 'domcontentloaded',
    })
    if (mode === 'blocked-js')
      await expect(page.locator('html')).toHaveAttribute(
        'data-intro',
        'failed',
        { timeout: 15000 },
      )
    await expect(page.locator(`${section} h2`)).toHaveText('My Toolkit.')
    await page.locator(`${section} summary`).click()
    await expect(page.locator(`${section} ul li`)).toHaveCount(27)
    for (const item of await page.locator(`${section} ul li`).all()) {
      await item.scrollIntoViewIfNeeded()
      await expect(item.locator('strong')).toBeVisible()
      await expect(item.locator('p')).toBeVisible()
      expect((await item.locator('p').innerText()).length).toBeGreaterThan(25)
    }
    await page.locator('[data-orbital-diagram]').scrollIntoViewIfNeeded()
    await expectMotion(page, [false, false, false])
    await expect(page.locator('[data-core-energy]')).toHaveCSS('opacity', '1')
    if (mode === 'reduced') {
      const staticGround = await groundFrame(page)
      await page.locator(node('figma')).hover({ force: true })
      expect(await groundFrame(page)).toBe(staticGround)
      await page.locator(node('figma')).focus()
      await expect(page.locator('#technology-inspection strong')).toHaveText(
        'Figma',
      )
    }
    await context.close()
  }
})

for (const query of ['', '?smooth-scroll=1']) {
  test(`Projects hands off only at full restoration and reverses without pin or entrance resets ${query || 'native'}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`./${query}`)
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      {
        timeout: 15000,
      },
    )
    for (let step = 0; step < 55; step++) {
      if (
        (await page
          .locator('#projects')
          .getAttribute('data-active-project')) === 'codex-cos-team'
      )
        break
      await page.mouse.wheel(0, 120)
      await page.waitForTimeout(65)
    }
    await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')
    await expect(page.locator('#projects')).toHaveAttribute(
      'data-active-project',
      'codex-cos-team',
    )
    const duration = await page
      .locator('[data-projects-track]')
      .evaluate((track) => parseFloat(getComputedStyle(track).paddingBottom))
    expect(duration).toBe(900 * 0.85 * 4)
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-restored',
      'false',
    )
    await expectMotion(page, [false, false, false])
    for (let step = 0; step < 30; step++) {
      if (
        (await page.locator('main').getAttribute('data-projects-restored')) ===
        'true'
      )
        break
      await page.mouse.wheel(0, 60)
      await page.waitForTimeout(65)
    }
    await expect(page.locator('[data-projects-surface]')).toHaveCSS(
      'opacity',
      '0',
    )
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-restored',
      'true',
    )
    await expect(page.locator('main')).not.toHaveAttribute(
      'data-projects-tone',
      /.+/,
    )
    await expect(page.locator(`${section} h2`)).toBeInViewport()
    await expect(page.locator('#projects')).not.toHaveCSS('position', 'fixed')
    await expect(page.locator(system)).toHaveAttribute('data-motion', 'running')
    await expectMotion(page, [true, true, true])
    await expect(page.locator('[data-orbit-path]').last()).toHaveCSS(
      'opacity',
      '1',
    )
    for (let step = 0; step < 35; step++) {
      if (
        await page
          .locator('#projects')
          .evaluate((element) => getComputedStyle(element).position === 'fixed')
      )
        break
      await page.mouse.wheel(0, -60)
      await page.waitForTimeout(65)
    }
    await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')
    await expect(page.locator('[data-projects-surface]')).toHaveCSS(
      'opacity',
      '1',
    )
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-restored',
      'false',
    )
    await expectMotion(page, [false, false, false])
    await expect(page).toHaveURL(new URL(`./${query}`, page.url()).href)
    await expect(page.locator('[data-orbit-path]').last()).toHaveCSS(
      'opacity',
      '1',
    )
    // A direct anchor and refresh must survive pin setup too.
    await page.goto(`./${query}#technology-core`)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      {
        timeout: 15000,
      },
    )
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-restored',
      'true',
    )
    await expect(page.locator(`${section} h2`)).toBeInViewport()
    await expect(page.locator('[data-projects-surface]')).toHaveCSS(
      'opacity',
      '0',
    )
  })
}
