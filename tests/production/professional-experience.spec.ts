import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'

const evidence = process.env.PORTFOLIO_EXPERIENCE_EVIDENCE
const record = process.env.PORTFOLIO_EXPERIENCE_RECORD === '1'
const section = '#experience'
const pad = (chapter: number) => String(chapter).padStart(2, '0')

async function expectNoOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
}

for (const mode of ['native', 'Lenis']) {
  test(`Experience chapters follow ${mode} scroll and timeline selection`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo:
        record && evidence && mode === 'native' ? { dir: evidence } : undefined,
    })
    try {
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('response', (response) => {
        if (response.status() >= 400 && response.url().startsWith(baseURL!))
          errors.push(`${response.status()} ${response.url()}`)
      })
      await page.goto(
        mode === 'Lenis' ? `${baseURL}?smooth-scroll=1` : baseURL!,
      )
      await expect(page.locator('html')).toHaveAttribute(
        'data-intro',
        'complete',
        {
          timeout: 15000,
        },
      )
      if (mode === 'Lenis')
        await expect(page.locator('html')).toHaveAttribute(
          'data-scroll-mode',
          'lenis',
        )
      await expect(page.locator('#technology-core + #experience')).toHaveCount(
        1,
      )
      const track = page.locator('[data-experience-track]')
      await expect(track).toHaveAttribute('data-experience-enhanced')
      const links = track
        .getByRole('navigation', { name: 'Career timeline' })
        .getByRole('link')
      const panels = track.locator('[data-experience-chapter]')
      const count = await panels.count()
      const start = await page
        .locator(section)
        .evaluate((node) => window.scrollY + node.getBoundingClientRect().top)
      const segment =
        (await track.evaluate((node) =>
          Number.parseFloat(
            getComputedStyle(node.parentElement!).paddingBottom,
          ),
        )) / count
      expect(segment).toBeGreaterThan(450)

      const checkChapter = async (index: number) => {
        await expect(track).toHaveCSS('position', 'fixed')
        await expect(links.nth(index)).toHaveAttribute('aria-current', 'step')
        await expect(track.locator('[aria-current="step"]')).toHaveCount(1)
        const panel = panels.nth(index)
        await expect(panel).not.toHaveAttribute('inert')
        await expect(panel.locator('h3')).toBeInViewport({ ratio: 1 })
        await expect(panel).toHaveCSS('opacity', '1')
        await expect(track.locator('[data-experience-counter]')).toHaveText(
          `${pad(index + 1)} / ${pad(count)}`,
        )
        await expect(track).toHaveCSS('--chapter-index', String(index))
        await expect(
          track.locator('[data-experience-chapter][inert]'),
        ).toHaveCount(count - 1)
      }

      await page.evaluate(
        (top) => window.scrollTo({ top, behavior: 'instant' }),
        start - 260,
      )
      await page.mouse.move(1370, 620)
      await page.mouse.wheel(0, Math.round(260 + segment / 2))
      for (let index = 0; index < count; index++) {
        await checkChapter(index)
        if (mode === 'native' && evidence) {
          const label =
            index === 0
              ? 'initial'
              : index === count - 1
                ? 'final'
                : index === Math.floor(count / 2)
                  ? 'intermediate'
                  : null
          if (label)
            await page.screenshot({
              path: join(evidence, `desktop-${label}.png`),
            })
        }
        if (index < count - 1) await page.mouse.wheel(0, Math.round(segment))
      }
      await expect(
        panels.last().getByRole('heading', { name: 'Eskan Tisheh' }),
      ).toBeVisible()
      await expect(panels.last().getByText('Jul 2024 – Present')).toBeVisible()
      await expect(
        panels.last().getByText('Migrated the front end from Blazor to React.'),
      ).toBeVisible()
      await expectNoOverflow(page)

      await page.mouse.wheel(0, Math.round(segment))
      await expect(track).not.toHaveCSS('position', 'fixed')
      await expect(page.locator('#about')).toBeInViewport()
      for (let index = count - 1; index >= 0; index--) {
        await page.mouse.wheel(0, -Math.round(segment))
        await checkChapter(index)
      }

      await links.last().click()
      await checkChapter(count - 1)
      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeCloseTo(Math.round(start + segment * (count - 0.5)), -1)

      await page.keyboard.press('Tab')
      await links
        .first()
        .evaluate((element) => element.focus({ preventScroll: true }))
      await expect(links.first()).toHaveCSS('outline-style', 'solid')
      await page.keyboard.press('Enter')
      await checkChapter(0)
      await expect(links.first()).toBeFocused()
      await expect(page).toHaveURL(
        mode === 'Lenis' ? `${baseURL}?smooth-scroll=1` : baseURL!,
      )
      expect(errors).toEqual([])
    } finally {
      await context.close()
    }
  })
}

test('Experience remains readable on mobile, short screens, reduced motion and without scripts', async ({
  browser,
  baseURL,
}) => {
  for (const options of [
    { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    { viewport: { width: 1440, height: 700 } },
    {
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce' as const,
    },
    { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false },
  ]) {
    const context = await browser.newContext(options)
    try {
      const page = await context.newPage()
      await page.goto(baseURL!)
      const experience = page.locator(section)
      const track = experience.locator('[data-experience-track]')
      if (options.javaScriptEnabled !== false && !options.reducedMotion)
        await expect(page.locator('html')).toHaveAttribute(
          'data-intro',
          'complete',
          {
            timeout: 15000,
          },
        )
      await expect(track).not.toHaveAttribute('data-experience-enhanced')
      const panels = experience.getByRole('article')
      await expect(panels).toHaveCount(
        await experience.getByRole('navigation').getByRole('link').count(),
      )
      await expect(
        panels.last().getByRole('heading', { name: 'Eskan Tisheh' }),
      ).toBeVisible()
      for (const panel of await panels.all()) {
        await expect(panel).toBeVisible()
        await expect(panel).not.toHaveAttribute('inert')
      }
      await expectNoOverflow(page)
      if (options.isMobile && evidence)
        await experience.screenshot({
          path: join(evidence, 'mobile-chronology.png'),
        })
      await experience.getByRole('navigation').getByRole('link').last().click()
      await expect(page).toHaveURL(/#experience-eskan-tisheh$/)
    } finally {
      await context.close()
    }
  }
})
