import { expect, test } from '@playwright/test'

test.describe('week label in a browser behind UTC', () => {
  test.use({ timezoneId: 'America/Los_Angeles' })

  test('shows the local week in a browser behind UTC', async ({ page }) => {
    // 07:59 UTC on Mon 4 Jan 2027 is still Sun 3 Jan 23:59 in Los Angeles.
    await page.clock.setFixedTime(new Date('2027-01-04T07:59:00Z'))
    await page.goto('/')

    await expect(page.locator('.week-label')).toHaveText(
      'This week \u00B7 28 Dec \u2013 3 Jan',
    )
  })
})

test.describe('header at 561px', () => {
  test.use({ viewport: { width: 561, height: 800 } })

  test('keeps the week label on one line at 561px', async ({ page }) => {
    await page.goto('/')

    const label = page.locator('.week-label')
    await expect(label).toBeVisible()

    const { labelHeight, lineHeight, overflow } = await label.evaluate((el) => ({
      labelHeight: el.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(el).lineHeight) || el.getBoundingClientRect().height,
      overflow:
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }))
    expect(labelHeight).toBeLessThan(lineHeight * 1.5)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
