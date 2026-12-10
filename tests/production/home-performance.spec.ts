import { test, expect } from '@playwright/test'

for (const rate of [1, 4]) {
  test(`home scroll performance CPU ${rate}x`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute(
      'data-intro',
      'complete',
      { timeout: 30000 },
    )
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-scene',
      'active',
    )
    const result = await page.evaluate(async () => {
      const track = document.querySelector<HTMLElement>(
        '[data-projects-track]',
      )!
      const end =
        track.getBoundingClientRect().top +
        scrollY +
        parseFloat(getComputedStyle(track).paddingBottom) +
        innerHeight * 1.3
      const longTasks: number[] = []
      const observer = new PerformanceObserver((list) =>
        list.getEntries().forEach((entry) => longTasks.push(entry.duration)),
      )
      observer.observe({ entryTypes: ['longtask'] })
      const intervals: number[] = []
      let previous = 0
      const start = performance.now()
      await new Promise<void>((resolve) => {
        function step(time: number) {
          if (previous) intervals.push(time - previous)
          previous = time
          const progress = Math.min((time - start) / 12000, 1)
          window.scrollTo({ top: end * progress, behavior: 'instant' })
          if (progress < 1) requestAnimationFrame(step)
          else resolve()
        }
        requestAnimationFrame(step)
      })
      observer.disconnect()
      intervals.sort((a, b) => a - b)
      return {
        frames: intervals.length,
        median: intervals[Math.floor(intervals.length * 0.5)],
        p95: intervals[Math.floor(intervals.length * 0.95)],
        max: Math.max(...intervals),
        over50: intervals.filter((value) => value > 50).length,
        longTasks: longTasks.length,
        longestTask: Math.max(0, ...longTasks),
      }
    })
    console.log(`CPU ${rate}x: ${JSON.stringify(result)}`)
    expect(result.frames).toBeGreaterThan(0)
    await expect(page.locator('main')).toHaveAttribute(
      'data-projects-restored',
      'true',
    )
    await cdp.detach()
  })
}
