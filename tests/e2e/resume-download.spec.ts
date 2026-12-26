import { expect, test } from '@playwright/test'

test('resume language picker downloads both PDFs and restores focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'complete')
  const trigger = page.getByRole('button', { name: 'Download résumé' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Download résumé' })
  await expect(dialog).toBeVisible()
  for (const [name, file] of [
    ['English', 'Abolfazl-Bagheri-Resume-EN.pdf'],
    ['Persian', 'Abolfazl-Bagheri-Resume-FA.pdf'],
  ]) {
    const downloadPromise = page.waitForEvent('download')
    await dialog.getByRole('link', { name }).click()
    expect((await downloadPromise).suggestedFilename()).toBe(file)
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    await trigger.click()
  }
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
})

test('resume picker uses Persian copy when the language changes', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-locale', 'fa'))
  await page.goto('./')
  await page.getByRole('button', { name: 'دریافت رزومه' }).click()
  const dialog = page.getByRole('dialog', { name: 'دانلود رزومه' })
  await expect(dialog.getByRole('link', { name: 'فارسی' })).toBeVisible()
  await expect(dialog.getByRole('link', { name: 'انگلیسی' })).toBeVisible()
})
