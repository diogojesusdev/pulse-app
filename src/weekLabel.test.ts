import { afterEach, describe, expect, it } from 'vitest'
import { weekRangeLabel } from './weekLabel'

const originalTz = process.env.TZ

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ
  else process.env.TZ = originalTz
})

describe('weekRangeLabel', () => {
  it('starts a new week on Monday at 00:00', () => {
    expect(weekRangeLabel(new Date(2027, 0, 4, 0, 0))).toBe('4 \u2013 10 Jan')
  })

  it('keeps Sunday 23:59 in the week that began on Monday', () => {
    expect(weekRangeLabel(new Date(2027, 0, 3, 23, 59))).toBe('28 Dec \u2013 3 Jan')
  })

  it('uses the local date when UTC is already the next day (America/Los_Angeles)', () => {
    process.env.TZ = 'America/Los_Angeles'
    const date = new Date(2027, 0, 3, 23, 59)
    expect(date.getUTCDate()).toBe(4)
    expect(weekRangeLabel(date)).toBe('28 Dec \u2013 3 Jan')
  })

  it('keeps seven days across the spring clock change (Europe/London)', () => {
    process.env.TZ = 'Europe/London'
    expect(weekRangeLabel(new Date(2027, 2, 22, 23, 30))).toBe('22 \u2013 28 Mar')
  })

  it('keeps seven days across the autumn clock change (Europe/London)', () => {
    process.env.TZ = 'Europe/London'
    expect(weekRangeLabel(new Date(2027, 9, 31, 23, 30))).toBe('25 \u2013 31 Oct')
  })

  it('writes the month once when both dates share it', () => {
    const label = weekRangeLabel(new Date(2026, 0, 7, 12, 0))
    expect(label).toBe('5 \u2013 11 Jan')
    expect(label).not.toContain('5 Jan')
  })

  it('keeps both months when the week crosses a month', () => {
    expect(weekRangeLabel(new Date(2026, 3, 1, 12, 0))).toBe('30 Mar \u2013 5 Apr')
  })

  it('crosses a month boundary', () => {
    expect(weekRangeLabel(new Date(2026, 8, 30, 12, 0))).toBe('28 Sep \u2013 4 Oct')
  })

  it('crosses a year boundary without showing a year', () => {
    const label = weekRangeLabel(new Date(2027, 0, 1, 12, 0))
    expect(label).toBe('28 Dec \u2013 3 Jan')
    expect(label).not.toMatch(/\d{4}/)
  })

  it('includes the leap day', () => {
    expect(weekRangeLabel(new Date(2028, 1, 29, 12, 0))).toBe('28 Feb \u2013 5 Mar')
  })

  it('writes single-digit days without a leading zero', () => {
    const label = weekRangeLabel(new Date(2026, 11, 29, 12, 0))
    expect(label).toBe('28 Dec \u2013 3 Jan')
    expect(label).not.toContain('03')
  })
})
