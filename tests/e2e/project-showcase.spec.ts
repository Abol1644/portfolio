import { expect, test } from '@playwright/test'
import { projects } from '../../src/data/projects'
const evidence = 'output/playwright/phase02'

test('shared scroll selection, repeated row clicks, interruption and fixed pin measurements', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(page.locator('main')).toHaveAttribute(
    'data-projects-scene',
    'active',
  )
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  const section = page.locator('#projects')
  const track = page.locator('[data-projects-track]')
  const geometry = () =>
    track.evaluate((node) => ({
      start: node.getBoundingClientRect().top + scrollY,
      duration: parseFloat(getComputedStyle(node).paddingBottom),
      height: node.getBoundingClientRect().height,
    }))
  const before = await geometry()
  const scroll = (y: number) =>
    page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
  await scroll(before.start - 2)
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0)
  await page.screenshot({ path: `${evidence}/collapsed.png` })
  for (const [index, project] of projects.entries()) {
    await scroll(before.start + ((index + 0.5) * before.duration) / projects.length)
    const button = page.getByRole('button', { name: new RegExp(project.title) })
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('button', { expanded: true })).toHaveCount(1)
    const panel = page.locator(`[data-project-panel="${project.slug}"]`)
    await expect(panel).toHaveCSS('height', '280px')
    await expect(
      page.getByRole('link', { name: `View Project — ${project.title}` }),
    ).toHaveAttribute(
      'href',
      new RegExp(`^/(?:portfolio/)?projects/${project.slug}/$`),
    )
    expect(
      (await panel.boundingBox())!.y + (await panel.boundingBox())!.height,
    ).toBeLessThan(901)
    await expect(
      panel.locator('[data-project-content] > div').first(),
    ).toHaveCSS('opacity', '1')
    await page.screenshot({ path: `${evidence}/${project.slug}.png` })
    expect(await geometry()).toEqual(before)
  }
  await page.getByRole('button', { name: /Orbit Store/ }).click()
  await expect(section).toHaveAttribute('data-active-project', 'orbit-store')
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBe(Math.round(before.start + before.duration / (2 * projects.length)))
  // Repeated clicks while a previous command is still animating must replace it.
  for (const name of [
    'Codex CoS Team',
    'Tisheh Manager',
    'Orbit Store',
    'Codex CoS Team',
  ]) {
    await page
      .getByRole('button', { name: new RegExp(name) })
      .click({ force: true })
  }
  await expect(section).toHaveAttribute('data-active-project', 'codex-cos-team')
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBe(Math.round(before.start + before.duration * (1 - 0.5 / projects.length)))
  await page.getByRole('button', { name: /Orbit Store/ }).click()
  await page.mouse.wheel(0, 100)
  await page.waitForTimeout(100)
  const interrupted = await page.evaluate(() => scrollY)
  await page.waitForTimeout(900)
  expect(await page.evaluate(() => scrollY)).toBeCloseTo(interrupted, 0)
  expect(await geometry()).toEqual(before)
  await page.getByRole('button', { name: /Orbit Store/ }).click()
  await scroll(before.start + before.duration * 0.6)
  await page.waitForTimeout(100)
  const jumped = await page.evaluate(() => scrollY)
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => scrollY)).toBe(jumped)
  // A native scrollbar jump also continues the existing controller's selection.
  for (const index of [0, 2, 1, 0]) {
    await scroll(before.start + ((index + 0.5) * before.duration) / projects.length)
    await expect(page.getByRole('button', { expanded: true })).toHaveCount(1)
    await expect(section).toHaveAttribute(
      'data-active-project',
      projects[index].slug,
    )
  }
  await page.getByRole('link', { name: 'View Project — Orbit Store' }).focus()
  await scroll(before.start + before.duration * 0.6)
  await expect(page.getByRole('button', { name: /Orbit Store/ })).toBeFocused()
})

for (const mode of ['mobile', 'short', 'reduced'] as const) {
  test(`${mode} uses manual accordion and accessible CTAs without overflow`, async ({
    page,
  }) => {
    await page.setViewportSize(
      mode === 'mobile'
        ? { width: 390, height: 844 }
        : { width: 1440, height: mode === 'short' ? 800 : 900 },
    )
    if (mode === 'reduced') await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./#projects')
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
    await expect(page.locator('main')).not.toHaveAttribute(
      'data-projects-scene',
      /.+/,
    )
    for (const project of projects) {
      const button = page.getByRole('button', {
        name: new RegExp(project.title),
      })
      await button.click()
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await expect(page.getByRole('button', { expanded: true })).toHaveCount(1)
      await expect(
        page.getByRole('link', { name: `View Project — ${project.title}` }),
      ).toBeVisible()
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width)
    if (mode === 'mobile') {
      await page.getByRole('button', { name: /Orbit Store/ }).click()
      await page
        .locator('[data-project-panel="orbit-store"]')
        .scrollIntoViewIfNeeded()
      await expect(
        page
          .locator(
            '[data-project-panel="orbit-store"] [data-project-content] > div',
          )
          .first(),
      ).toHaveCSS('opacity', '1')
      await page
        .locator('#projects')
        .screenshot({ path: `${evidence}/mobile.png` })
    }
    const last = page.getByRole('button', { name: /Codex CoS Team/ })
    if ((await last.getAttribute('aria-expanded')) === 'false')
      await last.click()
    await last.click()
    await expect(page.getByRole('button', { expanded: true })).toHaveCount(0)
  })
}

test('project links and direct loads preserve all listed static routes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const project of projects) {
    await page.goto('./#projects')
    await page.getByRole('button', { name: new RegExp(project.title) }).click()
    await page
      .getByRole('link', { name: `View Project — ${project.title}` })
      .click()
    await expect(page).toHaveURL(
      new RegExp(`/(?:portfolio/)?projects/${project.slug}/$`),
    )
    await page.reload()
    await expect(
      page.getByRole('heading', { name: project.title, exact: true }),
    ).toBeVisible()
  }
})

test('topic index keeps the outgoing frame composited until the new visual commits', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (keyframes, options) {
      const animation = animate.call(this, keyframes, options)
      if (
        this.className.toString().includes('frame') &&
        Array.isArray(keyframes) &&
        keyframes[1]?.opacity === 0.25
      ) {
        animation.addEventListener(
          'finish',
          () => {
            ;(
              window as Window & { topicExitOpacity?: string }
            ).topicExitOpacity = getComputedStyle(this).opacity
          },
          { once: true },
        )
      }
      return animation
    }
  })
  await page.goto('./projects/orbit-store/')
  await page.getByRole('button', { name: 'Visual Identity' }).click()
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as Window & { topicExitOpacity?: string }).topicExitOpacity,
      ),
    )
    .toBe('0.25')
  await expect(page.getByText('Brand study', { exact: true })).toBeVisible()
  await expect(page.locator('[class*="frame"]')).toHaveCSS('opacity', '1')
  await expect
    .poll(() =>
      page
        .locator('[class*="frame"]')
        .evaluate((node) => node.getAnimations().length),
    )
    .toBe(0)
})

test('row navigation uses the existing Lenis preview without competing scroll state', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./?smooth-scroll=1#projects')
  await expect(page.locator('html')).toHaveAttribute(
    'data-scroll-mode',
    'lenis',
  )
  await expect(page.locator('#projects')).toHaveAttribute(
    'data-active-project',
    'orbit-store',
  )
  await page.getByRole('button', { name: /Codex CoS Team/ }).click()
  await expect(
    page.getByRole('button', { name: /Codex CoS Team/ }),
  ).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('button', { name: /Tisheh Manager/ }).click()
  await page.mouse.wheel(0, -180)
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(1)
})
