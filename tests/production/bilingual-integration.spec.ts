import { expect, test, type Page } from '@playwright/test'

const projectSlugs = [
  'orbit-store',
  'tisheh-manager',
  'janatahrir',
  'codex-cos-team',
  'motion-agency',
] as const
const viewportWidths = [320, 390, 768, 1024, 1440, 1920]

async function waitForHome(page: Page) {
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete', {
    timeout: 15000,
  })
  await expect(page.locator('#hero-title')).toBeVisible()
}

async function switchLocale(page: Page, locale: 'en' | 'fa') {
  if ((await page.locator('html').getAttribute('lang')) === locale) return
  await page
    .locator('.language-switch')
    .evaluate((button: HTMLButtonElement) => button.click())
  await expect(page.locator('html')).toHaveAttribute('lang', locale)
}

async function enterPinnedProjects(page: Page) {
  const section = page.locator('#projects')
  for (let step = 0; step < 60; step++) {
    if (
      await section.evaluate(
        (element) => getComputedStyle(element).position === 'fixed',
      )
    )
      return
    await page.mouse.wheel(0, 120)
    await page.waitForTimeout(65)
  }
  throw new Error('Projects section did not enter its pinned state')
}

function captureRuntimeErrors(page: Page, baseURL: string) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(baseURL))
      errors.push(`${response.status()} ${response.url()}`)
  })
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(baseURL))
      errors.push(
        `Failed request ${request.url()}: ${request.failure()?.errorText}`,
      )
  })
  return errors
}

async function measureSwitch(page: Page, selector: string) {
  return page.evaluate(
    (rootSelector) =>
      new Promise<number>((resolve, reject) => {
        const button =
          document.querySelector<HTMLButtonElement>('.language-switch')
        const root = document.querySelector(rootSelector)
        if (!button || !root) {
          reject(
            new Error(`Missing locale switch or content root: ${rootSelector}`),
          )
          return
        }
        const previous = root.textContent
        const started = performance.now()
        const timeout = window.setTimeout(() => {
          observer.disconnect()
          reject(new Error(`Locale content did not update in ${rootSelector}`))
        }, 3000)
        const finish = () => {
          if (
            document.documentElement.lang !== 'en' &&
            document.documentElement.lang !== 'fa'
          )
            return
          if (root.textContent === previous) return
          window.clearTimeout(timeout)
          observer.disconnect()
          resolve(performance.now() - started)
        }
        const observer = new MutationObserver(finish)
        observer.observe(root, {
          childList: true,
          characterData: true,
          subtree: true,
        })
        button.click()
        finish()
      }),
    selector,
  )
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

test('saved Persian preference is applied before hydration and restored after hydration', async ({
  browser,
  baseURL,
}) => {
  const returningContext = await browser.newContext()
  const returningPage = await returningContext.newPage()
  await returningPage.addInitScript(() => {
    localStorage.setItem('portfolio-locale', 'fa')
  })
  await returningPage.route('**/_next/static/**/*.js', (route) => route.abort())
  await returningPage.goto(baseURL!)
  await expect(returningPage.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(returningPage.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(returningPage.locator('#hero-title')).toContainText('Abolfazl')
  await returningContext.close()

  const noJavaScriptContext = await browser.newContext({
    javaScriptEnabled: false,
  })
  const noJavaScriptPage = await noJavaScriptContext.newPage()
  await noJavaScriptPage.goto(baseURL!)
  await expect(noJavaScriptPage.locator('html')).toHaveAttribute('lang', 'en')
  await expect(noJavaScriptPage.locator('#hero-title')).toContainText(
    'Abolfazl',
  )
  await expect(noJavaScriptPage).toHaveTitle('Abolfazl Bagheri | Portfolio')
  await noJavaScriptContext.close()

  const firstVisitContext = await browser.newContext()
  const firstVisit = await firstVisitContext.newPage()
  await waitForHome(firstVisit)
  await expect(firstVisit.locator('html')).toHaveAttribute('lang', 'en')
  await expect(firstVisit.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(firstVisit).toHaveTitle('Abolfazl Bagheri | Portfolio')
  await firstVisitContext.close()

  const hydratedContext = await browser.newContext()
  const hydratedPage = await hydratedContext.newPage()
  await hydratedPage.addInitScript(() => {
    localStorage.setItem('portfolio-locale', 'fa')
  })
  await waitForHome(hydratedPage)
  await expect(hydratedPage.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(
    hydratedPage.getByRole('heading', { name: 'ابوالفضل باقری' }),
  ).toBeVisible()
  await expect(hydratedPage).toHaveTitle('ابوالفضل باقری | نمونه‌کار')
  await expect(
    hydratedPage.locator('meta[name="description"]').first(),
  ).toHaveAttribute('content', /طراحی و ساخت محصولات دیجیتال/)
  await hydratedContext.close()
})

test('Home, Technology Core and Experience keep active state through locale changes', async ({
  page,
  baseURL,
}) => {
  const errors = captureRuntimeErrors(page, baseURL!)
  await page.setViewportSize({ width: 1440, height: 900 })
  await waitForHome(page)
  await enterPinnedProjects(page)
  await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')

  const orbitRow = page.locator('#project-toggle-orbit-store')
  await orbitRow.click()
  await expect(orbitRow).toHaveAttribute('aria-expanded', 'true')
  // Selection starts a 720ms scroll tween. Compare the settled scroll
  // position, not two samples taken during that intentional movement.
  await expect
    .poll(async () => {
      const before = await page.evaluate(() => window.scrollY)
      await page.waitForTimeout(120)
      return Math.abs((await page.evaluate(() => window.scrollY)) - before)
    })
    .toBeLessThan(2)
  const scrollBeforeSwitch = await page.evaluate(() => window.scrollY)
  await switchLocale(page, 'fa')
  await expect(orbitRow).toHaveAttribute('aria-expanded', 'true')
  await expect(orbitRow).toContainText('۰۱')
  await expect(page.locator('#project-panel-orbit-store')).toContainText(
    'فروشگاه',
  )
  await expect(
    page.locator(
      '#project-panel-orbit-store [data-carousel-slide][aria-hidden="false"] img',
    ),
  ).toHaveAttribute('alt', /نمای دسکتاپ فروشگاه Orbit Store/)
  await expect(page.locator('#projects')).toHaveCSS('position', 'fixed')
  await expect(page).toHaveTitle('ابوالفضل باقری | نمونه‌کار')
  expect(
    Math.abs((await page.evaluate(() => window.scrollY)) - scrollBeforeSwitch),
  ).toBeLessThan(4)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')

  await page.locator('#technology-core').scrollIntoViewIfNeeded()
  const figma = page.locator('[data-orbit] [data-technology="figma"]')
  await figma.focus()
  const note = page.locator('#technology-inspection [role="status"]')
  await expect(note).toContainText('Figma')
  await switchLocale(page, 'en')
  await expect(note).toContainText('Figma')
  await switchLocale(page, 'fa')
  await expect(note).toContainText('Figma')
  expect(await note.innerText()).toMatch(/[\u0600-\u06FF]/)

  await page.locator('#experience').scrollIntoViewIfNeeded()
  const timeline = page.locator('[data-experience-track]')
  const chapOnline = timeline.locator('nav a').nth(1)
  await chapOnline.click()
  await expect(chapOnline).toHaveAttribute('aria-current', 'step')
  await switchLocale(page, 'en')
  await expect(chapOnline).toHaveAttribute('aria-current', 'step')
  await expect(
    timeline.locator('[data-experience-chapter]').nth(1).getByRole('heading'),
  ).toHaveText('Chap Online')
  await expect(page.locator('[data-experience-track]')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('workspace topics, fullscreen media, metadata and project switching stay bilingual', async ({
  page,
  baseURL,
}) => {
  const errors = captureRuntimeErrors(page, baseURL!)
  await page.goto('./projects/orbit-store/')
  await expect(page.locator('[data-project="orbit-store"] h1')).toBeVisible()
  await expect(page).toHaveTitle('Orbit Store | Abolfazl Bagheri')

  const topics = page.locator('[aria-labelledby="index-title"] button')
  const note = page.locator('[aria-labelledby="note-title"] p')
  await topics.nth(2).click()
  await expect(topics.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect(note).toContainText('On mobile')
  await switchLocale(page, 'fa')
  await expect(topics.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect(topics.nth(2)).toContainText('۰۳')
  await expect(note).toContainText('در موبایل')
  await expect(
    page.locator('meta[name="description"]').first(),
  ).toHaveAttribute('content', /پلتفرم در حال توسعه/)

  await page.evaluate(() => {
    document
      .querySelectorAll('[aria-labelledby="index-title"] button')[3]
      .click()
    document.querySelector<HTMLButtonElement>('.language-switch')?.click()
  })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(topics.nth(3)).toHaveAttribute('aria-pressed', 'true')
  await expect(note).toContainText('sign-in form')
  await switchLocale(page, 'fa')
  await expect(topics.nth(3)).toHaveAttribute('aria-pressed', 'true')
  expect(await note.innerText()).toMatch(/[\u0600-\u06FF]/)
  await topics.nth(2).click()
  await expect(note).toContainText('در موبایل')

  const preview = page.locator('[aria-haspopup="dialog"]').first()
  await preview.click()
  const viewer = page.getByRole('dialog')
  await expect(viewer).toBeVisible()
  await expect(viewer).toHaveAttribute('dir', 'rtl')
  await expect(viewer.locator('#viewer-title')).toContainText('فروشگاه')
  await page.keyboard.press('ArrowRight')
  await expect(viewer.locator('#viewer-title')).toContainText('ورود')
  await page.keyboard.press('ArrowLeft')
  await expect(viewer.locator('#viewer-title')).toContainText('فروشگاه')
  await page
    .locator('.language-switch')
    .evaluate((button: HTMLButtonElement) => button.click())
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(viewer).toBeVisible()
  await expect(viewer).toHaveAttribute('dir', 'ltr')
  await expect(viewer.locator('#viewer-title')).toHaveText(
    'Storefront · Desktop',
  )
  await expect(viewer.locator('img')).toHaveAttribute(
    'alt',
    /Desktop catalog search/,
  )
  await page.keyboard.press('Escape')
  await expect(viewer).toHaveCount(0)
  await expect(preview).toBeFocused()

  await page.getByRole('link', { name: 'Next project' }).click()
  await expect(page).toHaveURL(/projects\/tisheh-manager\/$/)
  await expect(page.locator('[data-project="tisheh-manager"] h1')).toBeVisible()
  await expect(page).toHaveTitle('Tisheh Manager | Abolfazl Bagheri')
  await switchLocale(page, 'fa')
  await expect(page.locator('[data-project="tisheh-manager"]')).toHaveAttribute(
    'lang',
    'fa',
  )
  await expect(
    page.locator('meta[name="description"]').first(),
  ).toHaveAttribute('content', /سیستم CRM مصالح ساختمانی/)

  for (const slug of projectSlugs) {
    const response = await page.goto(`./projects/${slug}/`)
    expect(response?.status(), slug).toBe(200)
    await expect(page.locator(`[data-project="${slug}"] h1`)).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await switchLocale(page, 'en')
    await expect(page.locator(`[data-project="${slug}"]`)).toHaveAttribute(
      'lang',
      'en',
    )
    await switchLocale(page, 'fa')
    const descriptions = await page
      .locator('meta[name="description"]')
      .evaluateAll((elements) =>
        elements.map((element) => (element as HTMLMetaElement).content),
      )
    expect(descriptions.length, slug).toBeGreaterThan(0)
    expect(
      descriptions.every((description) => /[\u0600-\u06FF]/.test(description)),
    ).toBe(true)
  }
  expect(errors).toEqual([])
})

test('Home and Workspace hand off localized document metadata without blocking navigation', async ({
  page,
  baseURL,
}) => {
  const errors = captureRuntimeErrors(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await waitForHome(page)

  for (const locale of ['en', 'fa'] as const) {
    await switchLocale(page, locale)
    const homeTitle =
      locale === 'fa'
        ? 'ابوالفضل باقری | نمونه‌کار'
        : 'Abolfazl Bagheri | Portfolio'
    await expect(page).toHaveTitle(homeTitle)
    await page.locator('#project-toggle-orbit-store').click()
    await page.locator('#project-panel-orbit-store').getByRole('link').click()
    await expect(page).toHaveURL(/projects\/orbit-store\/$/)
    await expect(page).toHaveTitle('Orbit Store | Abolfazl Bagheri')
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(
      page.locator('meta[name="description"]').first(),
    ).toHaveAttribute(
      'content',
      locale === 'fa' ? /پلتفرم در حال توسعه/ : /in-development AI API/,
    )
    await page.locator('[data-workspace] header a[href="/portfolio/"]').click()
    await expect(page).toHaveURL(baseURL!)
    await expect(page).toHaveTitle(homeTitle)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
  }
  expect(errors).toEqual([])
})

test('mobile project drawer retains focus, state and labels across a locale switch', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  const errors = captureRuntimeErrors(page, baseURL!)
  try {
    await page.goto('./projects/orbit-store/')
    const toggle = page.locator('[aria-controls="project-explorer"]')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const drawer = page.locator('#project-explorer')
    await expect(drawer).toHaveAttribute('role', 'dialog')
    await expect(drawer).toHaveAttribute('aria-modal', 'true')
    await page.waitForTimeout(300)
    await expect(drawer.locator('[aria-current="page"]')).toBeFocused()

    await switchLocale(page, 'fa')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(drawer).toHaveAttribute('role', 'dialog')
    await expect(drawer).toContainText('پروژه‌ها')
    await expect(
      page.getByRole('button', { name: 'Switch to English' }),
    ).toBeAttached()

    const firstControl = drawer
      .locator('button:enabled, a[href], summary')
      .first()
    await firstControl.focus()
    await page.keyboard.press('Shift+Tab')
    expect(
      await page.evaluate(
        () => document.activeElement?.closest('#project-explorer') !== null,
      ),
    ).toBe(true)
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
    await expect
      .poll(async () => (await drawer.boundingBox())?.x ?? -1)
      .toBeGreaterThanOrEqual(389)
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect
      .poll(async () => {
        const bounds = await drawer.boundingBox()
        return (
          bounds !== null && bounds.x >= 0 && bounds.x + bounds.width <= 391
        )
      })
      .toBe(true)
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    expect(errors).toEqual([])
  } finally {
    await context.close()
  }
})

test('reduced motion keeps Persian and English entrances and topic changes immediate', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  try {
    await waitForHome(page)
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
    await switchLocale(page, 'fa')
    await expect(
      page.getByRole('heading', { name: 'ابوالفضل باقری' }),
    ).toBeVisible()

    await page
      .locator('#technology-core [data-orbital-diagram]')
      .scrollIntoViewIfNeeded()
    const positions = () =>
      page.locator('#technology-core [data-orbit]').evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect()
          return [rect.x, rect.y]
        }),
      )
    const before = await positions()
    await page.waitForTimeout(300)
    const after = await positions()
    for (let index = 0; index < before.length; index++) {
      expect(
        Math.hypot(
          after[index][0] - before[index][0],
          after[index][1] - before[index][1],
        ),
      ).toBeLessThan(0.5)
    }

    await page.goto('./projects/orbit-store/')
    const topics = page.locator('[aria-labelledby="index-title"] button')
    const note = page.locator('[aria-labelledby="note-title"] p')
    await switchLocale(page, 'fa')
    await topics.nth(1).click()
    await expect(topics.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await expect(note).toContainText('حلقه')
    await switchLocale(page, 'en')
    await topics.nth(2).click()
    await expect(topics.nth(2)).toHaveAttribute('aria-pressed', 'true')
    await expect(note).toContainText('On mobile')
  } finally {
    await context.close()
  }
})

test('all public routes fit six viewport widths in English and Persian', async ({
  page,
}) => {
  const routes = ['./', ...projectSlugs.map((slug) => `./projects/${slug}/`)]
  for (const route of routes) {
    await page.goto(route)
    if (route === './') {
      await expect(page.locator('html')).toHaveAttribute(
        'data-intro',
        'complete',
        {
          timeout: 15000,
        },
      )
    } else {
      await expect(page.locator('[data-project] h1')).toBeVisible()
    }

    for (const locale of ['en', 'fa'] as const) {
      await switchLocale(page, locale)
      for (const width of viewportWidths) {
        await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 })
        await page.evaluate(() =>
          window.scrollTo({ top: 0, behavior: 'instant' }),
        )
        await page.waitForTimeout(45)
        const metrics = await page.evaluate(() => {
          const clipped = Array.from(
            document.querySelectorAll<HTMLElement>(
              'h1, h2, h3, p, button, a:not([data-home-logo])',
            ),
          )
            .filter((element) => {
              if (element.closest('[inert]')) return false
              const rect = element.getBoundingClientRect()
              const style = getComputedStyle(element)
              return (
                rect.width > 0 &&
                rect.height > 0 &&
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                Number(style.opacity) > 0 &&
                element.scrollWidth > element.clientWidth + 2
              )
            })
            .map((element) => ({
              tag: element.tagName,
              text: element.textContent?.trim().slice(0, 60),
              width: element.clientWidth,
              scrollWidth: element.scrollWidth,
            }))
          return {
            viewport: window.innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            clipped,
          }
        })
        expect(
          metrics.documentWidth,
          `${route} ${locale} at ${width}px has horizontal overflow`,
        ).toBeLessThanOrEqual(width)
        expect(
          metrics.clipped,
          `${route} ${locale} at ${width}px has clipped text`,
        ).toEqual([])
      }
    }
  }
})

test('language switching remains responsive at normal and 4x CPU speed', async ({
  page,
}) => {
  await waitForHome(page)
  const cdp = await page.context().newCDPSession(page)
  const samples = {
    home: { normal: [] as number[], cpu4x: [] as number[] },
    workspace: { normal: [] as number[], cpu4x: [] as number[] },
  }

  async function collect(selector: string, target: number[]) {
    for (let index = 0; index < 5; index++)
      target.push(await measureSwitch(page, selector))
  }

  try {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await collect('#hero-title', samples.home.normal)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await collect('#hero-title', samples.home.cpu4x)

    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await page.goto('./projects/orbit-store/')
    await expect(page.locator('[data-project="orbit-store"] h1')).toBeVisible()
    await collect('[aria-labelledby="note-title"] p', samples.workspace.normal)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await collect('[aria-labelledby="note-title"] p', samples.workspace.cpu4x)
  } finally {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await cdp.detach()
  }

  const summary = Object.fromEntries(
    Object.entries(samples).map(([surface, values]) => [
      surface,
      Object.fromEntries(
        Object.entries(values).map(([mode, timings]) => [
          mode,
          {
            samplesMs: timings.map((value) => Number(value.toFixed(1))),
            medianMs: Number(median(timings).toFixed(1)),
            maxMs: Number(Math.max(...timings).toFixed(1)),
          },
        ]),
      ),
    ]),
  )
  await test.info().attach('bilingual-switch-performance.json', {
    body: JSON.stringify(summary, null, 2),
    contentType: 'application/json',
  })
  expect(samples.home.normal.length).toBe(5)
  expect(samples.home.cpu4x.length).toBe(5)
  expect(samples.workspace.normal.length).toBe(5)
  expect(samples.workspace.cpu4x.length).toBe(5)
  expect(
    Math.max(...samples.home.normal, ...samples.workspace.normal),
  ).toBeLessThan(500)
  expect(
    Math.max(...samples.home.cpu4x, ...samples.workspace.cpu4x),
  ).toBeLessThan(1000)
})
