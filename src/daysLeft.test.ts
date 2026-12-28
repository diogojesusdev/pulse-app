import { describe, expect, it } from 'vitest'
import { daysLeftLabel } from './daysLeft'

describe('daysLeftLabel', () => {
  it.each([
    ['Monday 29 Dec 2025', new Date(2025, 11, 29, 12), '5 days left'],
    ['Tuesday 30 Dec 2025', new Date(2025, 11, 30, 12), '4 days left'],
    ['Wednesday 31 Dec 2025', new Date(2025, 11, 31, 12), '3 days left'],
    ['Thursday 1 Jan 2026', new Date(2026, 0, 1, 12), '2 days left'],
    ['Monday 5 Jan 2026 00:00', new Date(2026, 0, 5, 0, 0), '5 days left'],
  ])('%s counts the working days left', (_name, date, expected) => {
    expect(daysLeftLabel(date)).toBe(expected)
  })

  it.each([
    ['Friday 2 Jan 2026', new Date(2026, 0, 2, 12)],
    ['Friday 2 Jan 2026 23:59', new Date(2026, 0, 2, 23, 59)],
    ['Friday 9 Jan 2026', new Date(2026, 0, 9, 12)],
    ['Friday 25 Dec 2026', new Date(2026, 11, 25, 12)],
  ])('%s uses the singular, never 0 days or 1 days', (_name, date) => {
    expect(daysLeftLabel(date)).toBe('1 day left')
  })

  it('Sunday 27 Dec 2026 is the weekend, not a count', () => {
    expect(daysLeftLabel(new Date(2026, 11, 27, 12))).toBe('weekend')
  })

  it.each([
    ['Saturday 3 Jan 2026', new Date(2026, 0, 3, 12)],
    ['Sunday 4 Jan 2026', new Date(2026, 0, 4, 12)],
    ['Friday 23:59 -> Saturday 00:00', new Date(2026, 0, 3, 0, 0)],
    ['Sunday 23:59', new Date(2026, 0, 4, 23, 59)],
  ])('%s is the weekend with no digit', (_name, date) => {
    const label = daysLeftLabel(date)
    expect(label).toBe('weekend')
    expect(label).not.toMatch(/\d/)
  })

  it('flips at the Friday/Saturday and Sunday/Monday midnights', () => {
    expect(daysLeftLabel(new Date(2026, 0, 2, 23, 59))).toBe('1 day left')
    expect(daysLeftLabel(new Date(2026, 0, 3, 0, 0))).toBe('weekend')
    expect(daysLeftLabel(new Date(2026, 0, 4, 23, 59))).toBe('weekend')
    expect(daysLeftLabel(new Date(2026, 0, 5, 0, 0))).toBe('5 days left')
  })

  it('counts down Monday to Sunday', () => {
    const week = [29, 30, 31, 1, 2, 3, 4].map((d, i) =>
      daysLeftLabel(i < 3 ? new Date(2025, 11, d, 12) : new Date(2026, 0, d, 12)),
    )
    expect(week).toEqual([
      '5 days left',
      '4 days left',
      '3 days left',
      '2 days left',
      '1 day left',
      'weekend',
      'weekend',
    ])
  })
})
