import { expect, test } from '@playwright/test'

test('loads the Pulse shell', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))

  await page.goto('/')

  await expect(
    page.getByRole('heading', { level: 1, name: /everyone knows/i }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 3, name: /no updates yet/i }),
  ).toBeVisible()
  await expect(page.getByText('0 updates')).toBeVisible()
  await expect(page.getByText('quiet', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})
