import { expect, test, type Page } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const projects = [
  {
    title: 'Orbit Store',
    slug: 'orbit-store',
    description:
      'A modern online storefront built with Next.js, React, and TypeScript.',
    category: 'Commerce · Next.js / React / TypeScript',
  },
  {
    title: 'Tisheh Manager',
    slug: 'tisheh-manager',
    description:
      'A Persian, right-to-left construction management system for sales, orders, warehouses, and distribution.',
    category: 'Operations · RTL application',
  },
  {
    title: 'Janatahrir',
    slug: 'janatahrir',
    description:
      'An e-commerce project with product catalog management and tools for auditing and comparing product prices.',
    category: 'Commerce · Catalog & pricing tools',
  },
  {
    title: 'Codex CoS Team',
    slug: 'codex-cos-team',
    description:
      'A local MCP server that coordinates coding tasks, owner approvals, and independent reviews through Chat On Steroids.',
    category: 'Developer tooling · MCP',
  },
]
const evidence =
  process.env.PORTFOLIO_ACCEPTANCE_EVIDENCE_DIR ??
  'output/playwright/projects-hotfix/acceptance'
const recording = process.env.PORTFOLIO_ACCEPTANCE_RECORD === '1'

async function waitForHome(page: Page) {
  await expect(
    page.getByRole('heading', { name: /Abolfazl Bagheri/i }),
  ).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 15000,
  })
  await expect(page.locator('[data-loading-overlay]')).toHaveCount(0)
  await expect(page.getByAltText('Portrait of Abolfazl Bagheri')).toBeVisible()
  await expect(page.locator('#projects img')).toHaveCount(0)
}

async function visibleProject(page: Page, index: number, pinned: boolean) {
  const project = projects[index]
  const row = page.getByRole('button', { name: new RegExp(project.title) })
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  await expect(
    page.locator('#projects').getByRole('button', { expanded: true }),
  ).toHaveCount(1)
  const control = await row.getAttribute('aria-controls')
  expect(control).toBeTruthy()
  const panel = page.locator(`#${control}`)
  await expect(panel).not.toHaveAttribute('inert')
  await expect(
    panel.getByText(project.description, { exact: true }),
  ).toBeVisible()
  await expect(panel.getByText(project.category, { exact: true })).toBeVisible()
  await expect(
    panel.getByText('Project screenshots are not available yet.', {
      exact: true,
    }),
  ).toBeVisible()
  const cta = panel.getByRole('link', {
    name: `View Project — ${project.title}`,
  })
  await expect(cta).toBeVisible()
  await expect(cta).toHaveAttribute(
    'href',
    `/portfolio/projects/${project.slug}/`,
  )
  const details = panel.locator('[data-project-content] > div').first()
  await expect(details).toHaveCSS('opacity', '1')
  expect((await panel.boundingBox())!.height).toBeGreaterThan(200)
  if (pinned) {
    await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')
    for (const node of [
      panel.getByText(project.description, { exact: true }),
      panel.getByText(project.category, { exact: true }),
      panel.getByText('Project screenshots are not available yet.', {
        exact: true,
      }),
      cta,
    ]) {
      await expect(node).toBeInViewport({ ratio: 1 })
    }
  }
  return cta
}

async function wheelToProject(page: Page, index: number, direction: 1 | -1) {
  const row = page.getByRole('button', {
    name: new RegExp(projects[index].title),
  })
  await expect(row).toBeAttached()
  for (let step = 0; step < 60; step++) {
    const expanded = (await row.getAttribute('aria-expanded')) === 'true'
    const pinned = await page
      .locator('#projects')
      .evaluate((node) => getComputedStyle(node).position === 'fixed')
    if (expanded && pinned) {
      await visibleProject(page, index, true)
      return
    }
    await page.mouse.wheel(0, direction * 120)
    await page.waitForTimeout(70)
  }
  throw new Error(
    `Real wheel scrolling did not visibly expand ${projects[index].title}`,
  )
}

test('production wheel scrolling, reverse scrolling, entire-row clicks and CTA navigation with zero media', async ({
  browser,
  baseURL,
}) => {
  await mkdir(evidence, { recursive: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: recording
      ? { dir: evidence, size: { width: 1440, height: 900 } }
      : undefined,
  })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const observations: object[] = []
  const capture = async (label: string) => {
    const screenshot = `${label}.png`
    await page.screenshot({ path: join(evidence, screenshot) })
    observations.push({ step: label, url: page.url(), screenshot })
  }
  try {
    await page.goto(baseURL!)
    await waitForHome(page)
    const homeURL = page.url()
    await capture('hero')
    // These are actual wheel events; no scrollTo, state injection, hash jump or fixture media.
    for (let index = 0; index < projects.length; index++) {
      await wheelToProject(page, index, 1)
      await expect(page).toHaveURL(homeURL)
      await expect(page.locator('[data-projects-surface]')).toHaveCSS(
        'opacity',
        '1',
      )
      await capture(`forward-${projects[index].slug}`)
    }
    // Toolkit now sits between Projects and About; retain the About/release
    // assertions while traversing the actual intervening content with wheel input.
    for (let step = 0; step < 40; step++) {
      if (
        await page.locator('#about h2').evaluate((node) => {
          const box = node.getBoundingClientRect()
          return box.top >= 0 && box.bottom <= innerHeight
        })
      )
        break
      await page.mouse.wheel(0, 180)
      await page.waitForTimeout(70)
    }
    await expect(page.locator('#about h2')).toBeInViewport()
    await expect(page.locator('[data-projects-surface]')).toHaveCSS(
      'opacity',
      '0',
    )
    await capture('released')
    for (let index = projects.length - 1; index >= 0; index--) {
      await wheelToProject(page, index, -1)
      await expect(page).toHaveURL(homeURL)
      await capture(`reverse-${projects[index].slug}`)
    }
    // Number, whitespace and arrow end are all inside the row button's hit area.
    for (const index of [3, 2, 1, 0]) {
      const row = page.getByRole('button', {
        name: new RegExp(projects[index].title),
      })
      const box = (await row.boundingBox())!
      const x =
        index === 3 ? 8 : index === 2 ? box.width * 0.65 : box.width - 12
      await row.click({ position: { x, y: box.height / 2 } })
      await visibleProject(page, index, true)
      await expect(page).toHaveURL(homeURL)
      await capture(`click-${projects[index].slug}`)
    }
    for (let index = 0; index < projects.length; index++) {
      if (index > 0) {
        await page.goto(baseURL!)
        await waitForHome(page)
        await wheelToProject(page, 0, 1)
        await page
          .getByRole('button', { name: new RegExp(projects[index].title) })
          .click()
      }
      const cta = await visibleProject(page, index, true)
      await expect(page).toHaveURL(homeURL)
      await cta.click()
      await expect(page).toHaveURL(
        `${baseURL}projects/${projects[index].slug}/`,
      )
      await expect(
        page.getByRole('heading', { name: projects[index].title, exact: true }),
      ).toBeVisible()
      await capture(`cta-${projects[index].slug}`)
    }
    expect(errors).toEqual([])
  } finally {
    await writeFile(
      join(evidence, 'urls.json'),
      JSON.stringify(observations, null, 2),
    )
    if (page.video()) await capture('recording-final-frame')
    const video = page.video()
    await context.close()
    if (video) {
      const original = await video.path()
      const saved = join(evidence, 'continuous-scroll-and-click.webm')
      await video.saveAs(saved)
      if (original !== saved) await video.delete()
    }
  }
})

for (const mode of ['mobile', 'short', 'reduced'] as const) {
  test(`production ${mode} fallback keeps descriptions, metadata, empty state and CTA accessible`, async ({
    page,
  }) => {
    await page.setViewportSize(
      mode === 'mobile'
        ? { width: 390, height: 844 }
        : { width: 1440, height: mode === 'short' ? 800 : 900 },
    )
    if (mode === 'reduced') await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await waitForHome(page)
    const homeURL = page.url()
    await expect(page.locator('#projects')).not.toHaveCSS('position', 'fixed')
    for (let index = 0; index < projects.length; index++) {
      const row = page.getByRole('button', {
        name: new RegExp(projects[index].title),
      })
      await row.click()
      await visibleProject(page, index, false)
      await expect(page).toHaveURL(homeURL)
      await row.click()
      await expect(row).toHaveAttribute('aria-expanded', 'false')
      await expect(
        page.locator('#projects').getByRole('button', { expanded: true }),
      ).toHaveCount(0)
    }
    const first = page.getByRole('button', { name: /Orbit Store/ })
    await first.focus()
    await page.keyboard.press('Enter')
    await visibleProject(page, 0, false)
    await page.keyboard.press('Tab')
    await expect(
      page.getByRole('link', { name: 'View Project — Orbit Store' }),
    ).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Space')
    await expect(first).toHaveAttribute('aria-expanded', 'false')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width)
    await mkdir(evidence, { recursive: true })
    await page.screenshot({ path: join(evidence, `${mode}.png`) })
  })
}
