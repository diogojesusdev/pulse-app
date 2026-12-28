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

// Saturday 3 Jan 2026, local noon
const weekend = new Date(2026, 0, 3, 12)

test('shows the label and the days-left pill on a wide screen', async ({ page }) => {
  await page.clock.setFixedTime(weekend)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  await expect(page.locator('.week-label')).toBeVisible()
  await expect(page.getByText(/weekend/i).locator('visible=true').first()).toBeVisible()
  await expect(page.locator('.days-left-pill')).toHaveText(/weekend/i)
})

test('hides the label and the pill on a narrow screen', async ({ page }) => {
  await page.clock.setFixedTime(weekend)
  await page.setViewportSize({ width: 500, height: 800 })
  await page.goto('/')

  const pill = page.locator('.days-left-pill', { hasText: /weekend/i })
  await expect(pill).toHaveCount(1)
  await expect(pill).toBeHidden()
  await expect(page.locator('.week-label')).toBeHidden()
})

test('keeps label and pill on one line just above the breakpoint', async ({ page }) => {
  await page.clock.setFixedTime(weekend)
  const pill = page.locator('.days-left-pill', { hasText: /weekend/i })
  const label = page.locator('.week-label')

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const wideHeight = (await pill.boundingBox())!.height
  const wideLabelHeight = (await label.boundingBox())!.height

  await page.setViewportSize({ width: 561, height: 800 })
  await expect(pill).toBeVisible()
  await expect(label).toBeVisible()
  const pillBox = (await pill.boundingBox())!
  const labelBox = (await label.boundingBox())!
  expect(pillBox.height).toBeCloseTo(wideHeight, 0)
  expect(labelBox.height).toBeCloseTo(wideLabelHeight, 0)
  for (const box of [pillBox, labelBox]) {
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(561)
  }
})
