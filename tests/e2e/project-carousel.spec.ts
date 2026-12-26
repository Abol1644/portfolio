import { expect, test } from '@playwright/test'
const fixture = 'http://localhost:3100/'
const evidence = 'output/playwright/phase02'

for (const count of [0, 1, 2, 4]) {
  test(`carousel handles ${count} assets without duplicates`, async ({
    page,
  }) => {
    await page.goto(`${fixture}?count=${count}`)
    await expect(page.locator('img')).toHaveCount(count)
    await expect(page.getByRole('button', { name: 'Next image' })).toHaveCount(
      count > 1 ? 1 : 0,
    )
    if (count > 1) {
      await page.getByRole('button', { name: 'Previous image' }).click()
      await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
        'data-selected-slide',
        String(count - 1),
      )
      await page.getByRole('button', { name: 'Next image' }).click()
      await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
        'data-selected-slide',
        '0',
      )
    }
  })
}

test('carousel controls, rapid interruption, keyboard, per-instance retention and RTL', async ({
  page,
}) => {
  await page.goto(fixture)
  const carousel = page.locator('[data-project-carousel]')
  await expect(page.getByRole('img')).toHaveCount(1)
  await expect
    .poll(() =>
      page
        .locator('[data-carousel-slide]')
        .first()
        .evaluate((node) => getComputedStyle(node).transform),
    )
    .not.toBe('none')
  await page.screenshot({ path: `${evidence}/carousel-fixture-first.png` })
  for (let i = 0; i < 7; i++)
    await page.getByRole('button', { name: 'Next image' }).click()
  await expect(carousel).toHaveAttribute('data-selected-slide', '3')
  await page.getByRole('button', { name: 'Image 2 of 4' }).click()
  await expect(carousel).toHaveAttribute('data-selected-slide', '1')
  await page.getByRole('button', { name: 'Toggle gallery visibility' }).click()
  await page.getByRole('button', { name: 'Toggle gallery visibility' }).click()
  await expect(carousel).toHaveAttribute('data-selected-slide', '1')
  await page.getByRole('button', { name: 'Next image' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(carousel).toHaveAttribute('data-selected-slide', '2')
  await page.keyboard.press('Home')
  await expect(carousel).toHaveAttribute('data-selected-slide', '0')
  await page.keyboard.press('End')
  await expect(carousel).toHaveAttribute('data-selected-slide', '3')
  await expect(
    page.getByRole('img', { name: 'Abstract test fixture 4' }),
  ).toBeVisible()
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${evidence}/carousel-fixture-last.png` })
  await page.goto(`${fixture}?dir=rtl`)
  await page.getByRole('button', { name: 'Next image' }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(carousel).toHaveAttribute('data-selected-slide', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('button', { name: 'Next image' }).click()
  await expect(carousel).toHaveAttribute('data-selected-slide', '2')
})

test('pointer drag, touch swipe and vertical scrolling coexist', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.goto(fixture)
  const stage = page.getByLabel('Project images', { exact: true })
  const box = (await stage.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(280, y)
  await page.mouse.down()
  await page.mouse.move(120, y, { steps: 10 })
  await page.mouse.up()
  await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
    'data-selected-slide',
    '1',
  )
  const session = await context.newCDPSession(page)
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 280, y }],
  })
  for (const x of [250, 220, 180, 120])
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y }],
    })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
    'data-selected-slide',
    '2',
  )
  await page.screenshot({ path: `${evidence}/carousel-fixture-mobile.png` })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 180, y }],
  })
  for (const dy of [20, 50, 90, 150])
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 180, y: y - dy }],
    })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(30)
  await expect(page.locator('[data-project-carousel]')).toHaveAttribute(
    'data-selected-slide',
    '2',
  )
  await context.close()
})
