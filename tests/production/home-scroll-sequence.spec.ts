import { expect, test } from '@playwright/test'

const projects = [
  'orbit-store',
  'tisheh-manager',
  'codex-cos-team',
  'pishro-cafe',
]

for (const settings of [
  { width: 1366, height: 600, locale: 'en', smooth: false },
  { width: 1366, height: 700, locale: 'en', smooth: false },
  { width: 1366, height: 768, locale: 'fa', smooth: false },
  { width: 1440, height: 800, locale: 'fa', smooth: true },
  { width: 1440, height: 900, locale: 'en', smooth: false },
]) {
  test(`complete light → pin → dark sequence ${settings.width}×${settings.height} ${settings.locale} ${settings.smooth ? 'Lenis' : 'native'}`, async ({
    page,
  }, info) => {
    await page.setViewportSize(settings)
    await page.addInitScript(
      (locale) => localStorage.setItem('portfolio-locale', locale),
      settings.locale,
    )
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(settings.smooth ? './?smooth-scroll=1' : './')
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      { timeout: 15000 },
    )
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-scene',
      'active',
    )
    const light = page.locator('[data-ambient-light]')
    const surface = page.locator('[data-projects-surface]')
    const section = page.locator('#projects')
    const canvas = page.locator('[data-home-pixels]')
    const scroll = async (top: number) => {
      await page.evaluate(
        (y) => window.scrollTo({ top: y, behavior: 'instant' }),
        top,
      )
    }
    const capture = async (name: string) => {
      await page.screenshot({ path: info.outputPath(`${name}.png`) })
    }
    const { start, duration } = await page
      .locator('[data-projects-track]')
      .evaluate((node) => ({
        start: node.getBoundingClientRect().top + scrollY,
        duration: parseFloat(getComputedStyle(node).paddingBottom),
      }))
    const expectedDuration = settings.height * 0.85 * projects.length
    expect(Math.abs(duration - expectedDuration)).toBeLessThanOrEqual(1)
    await expect(section).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(surface).toHaveCSS('opacity', '0')
    await expect(page.locator('[data-projects-reveal]').first()).toHaveCSS(
      'opacity',
      '0',
    )
    await capture('01-hero')
    await scroll(start * 0.62)
    await expect
      .poll(() =>
        light.evaluate((node) =>
          parseFloat(getComputedStyle(node).getPropertyValue('--light-scale')),
        ),
      )
      .toBeGreaterThan(2)
    await expect(surface).toHaveCSS('opacity', '0')
    await capture('02-expanding-light')
    await scroll(start * 0.95)
    await expect(surface).toHaveCSS('opacity', '1')
    await capture('03-light-becomes-background')
    for (const [index, slug] of projects.entries()) {
      await scroll(start + (duration * (index + 0.5)) / projects.length)
      await expect(section).toHaveAttribute('data-active-project', slug)
      await expect(section).toHaveCSS('position', 'fixed')
      expect(Math.abs((await section.boundingBox())!.y)).toBeLessThan(1)
      const content = page.locator(`[data-project-panel="${slug}"]`)
      const panelHeight = await content.evaluate(
        (node) => node.firstElementChild!.getBoundingClientRect().height,
      )
      await expect
        .poll(() =>
          content.evaluate((node) => node.getBoundingClientRect().height),
        )
        .toBeCloseTo(panelHeight, 0)
      // All project headings and the open panel remain within the pinned viewport.
      const bottom = await page
        .locator('[data-projects-reveal]')
        .last()
        .evaluate((node) => node.getBoundingClientRect().bottom)
      expect(bottom).toBeLessThanOrEqual(settings.height + 1)
      await capture(`04-pinned-${index}`)
    }
    const before = await canvas.evaluate((node) =>
      (node as HTMLCanvasElement).toDataURL(),
    )
    await expect
      .poll(() =>
        canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL()),
      )
      .not.toBe(before)
    await scroll(start + duration + 120)
    await expect(section).toHaveCSS('position', 'relative')
    await expect
      .poll(() =>
        surface.evaluate((node) => parseFloat(getComputedStyle(node).opacity)),
      )
      .toBeLessThan(1)
    await capture('05-releasing')
    await scroll(start + duration + 1000)
    await expect(surface).toHaveCSS('opacity', '0')
    await expect(page.locator('main')).not.toHaveAttribute('data-projects-tone')
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-restored',
      'true',
    )
    await capture('06-original-background')
    await scroll(start + duration * 0.4)
    await expect(section).toHaveCSS('position', 'fixed')
    await expect(surface).toHaveCSS('opacity', '1')
    await scroll(0)
    await expect(surface).toHaveCSS('opacity', '0')
    await expect(light).toHaveCSS('--light-scale', '1')
    await expect(light).toBeVisible()
    await expect(page.locator('[data-home-header]')).toBeInViewport()
    expect(errors).toEqual([])
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  })
}
