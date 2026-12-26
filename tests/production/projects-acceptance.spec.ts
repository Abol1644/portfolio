import { expect, test, type Page } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const projects = [
  {
    title: 'Orbit Store',
    slug: 'orbit-store',
    description:
      'An in-development AI API and CS2 commerce platform. I designed the bilingual storefront and built its responsive React interface, authentication, and catalog foundations.',
    category: 'Digital commerce · Next.js / React / Supabase',
    imageCount: 3,
  },
  {
    title: 'Tisheh Manager',
    slug: 'tisheh-manager',
    description:
      'An RTL construction materials CRM with multi-shipment sales, warehouse transfers, fleet operations, geofencing and role-based access. I worked on its React frontend and API integration.',
    category: 'Enterprise CRM · React / TypeScript / MUI',
    imageCount: 7,
  },
  {
    title: 'Codex CoS Team',
    slug: 'codex-cos-team',
    description:
      'A Python MCP bridge for Codex and Chat On Steroids, with owner-bound task approval, durable SQLite state, session monitoring and evidence-based review.',
    category: 'Developer tooling · Python / MCP / SQLite',
    imageCount: 3,
  },
  {
    title: 'Pishro Cafe',
    slug: 'pishro-cafe',
    description: 'A local cafe POS and ERP connecting staff devices, orders, kitchen and bar. Recipe costing recalculates from ingredient purchase costs.',
    category: 'Cafe ERP / POS · React / TypeScript / SQLite',
    imageCount: 3,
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
  await expect(page.locator('#projects img')).toHaveCount(
    projects.reduce((sum, item) => sum + item.imageCount, 0),
  )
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
  if (project.imageCount) {
    await expect(panel.locator('[data-project-carousel] img')).toHaveCount(
      project.imageCount,
    )
    await expect(
      panel.locator('[data-carousel-slide][aria-hidden="false"] img'),
    ).toBeVisible()
  } else {
    await expect(
      panel.getByText('Project screenshots are not available yet.', {
        exact: true,
      }),
    ).toBeVisible()
  }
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
      ...(project.imageCount
        ? [panel.locator('[data-carousel-slide][aria-hidden="false"] img')]
        : [
            panel.getByText('Project screenshots are not available yet.', {
              exact: true,
            }),
          ]),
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

test('production wheel scrolling, reverse scrolling, project galleries and CTA navigation', async ({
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
    for (const index of projects.map((_, index) => index).reverse()) {
      const row = page.getByRole('button', {
        name: new RegExp(projects[index].title),
      })
      const box = (await row.boundingBox())!
      const x =
        index === projects.length - 1
          ? 8
          : index === 1
            ? box.width * 0.65
            : box.width - 12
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
  test(`production ${mode} fallback keeps descriptions, metadata, galleries and CTA accessible`, async ({
    page,
  }) => {
    await page.setViewportSize(
      mode === 'mobile'
        ? { width: 390, height: 844 }
        : { width: 1440, height: mode === 'short' ? 599 : 900 },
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

test('Tisheh opens the selected topic in the full gallery and cycles through all screenshots', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./projects/tisheh-manager/')
  await page.getByRole('button', { name: /Inspect Order book/ }).click()
  const viewer = page.getByRole('dialog')
  const image = viewer.locator('img')
  await expect(image).toHaveAttribute('src', /03-orders\.webp$/)
  const sources = new Set()
  for (let i = 0; i < 7; i++) {
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(2160)
    const source = await image.getAttribute('src')
    sources.add(source)
    await viewer.getByRole('button', { name: 'Next image' }).click()
    await expect(image).not.toHaveAttribute('src', source!)
  }
  expect(sources.size).toBe(7)
  await expect(image).toHaveAttribute('src', /03-orders\.webp$/)
})

test('CoS diagrams follow language and motion preferences in the viewer', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./projects/codex-cos-team/')
  const preview = page.locator('button[aria-haspopup="dialog"] img')
  await expect(preview).toHaveAttribute('src', /01-overview\.svg$/)
  await page.getByRole('button', { name: 'Show static diagram' }).click()
  await page.locator('.language-switch').click()
  await expect(preview).toHaveAttribute('src', /#fa-still$/)
  await preview.click()
  const viewer = page.getByRole('dialog')
  await viewer.getByRole('button', { name: 'اجرای حرکت' }).click()
  await expect(viewer.locator('img')).toHaveAttribute(
    'src',
    /01-overview\.svg#fa$/,
  )
  const next = viewer.getByRole('button', { name: 'تصویر بعدی' })
  await next.click()
  await expect(viewer.locator('img')).toHaveAttribute(
    'src',
    /02-approval\.svg#fa$/,
  )
  await next.click()
  await expect(viewer.locator('img')).toHaveAttribute(
    'src',
    /03-architecture\.svg#fa$/,
  )
  await expect(viewer.getByTitle('نمایش ثابت')).toHaveCount(0)
  await next.click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(viewer.getByTitle('نمایش ثابت')).toBeHidden()
})
