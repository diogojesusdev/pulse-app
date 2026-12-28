import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function renderAt(date: Date) {
  vi.useFakeTimers()
  vi.setSystemTime(date)
  const { container } = render(<App />)
  return {
    label: container.querySelector('.week-label') as HTMLElement,
    pill: container.querySelector('.days-left-pill') as HTMLElement,
  }
}

describe('days-left pill', () => {
  it.each([
    ['Monday 29 Dec 2025', new Date(2025, 11, 29, 12), '5 days left'],
    ['Thursday 1 Jan 2026', new Date(2026, 0, 1, 12), '2 days left'],
  ])('shows the count on %s', (_name, date, expected) => {
    const { pill } = renderAt(date)
    expect(pill).toHaveTextContent(expected)
  })

  it('shows the singular on Friday, never 0 days left', () => {
    const { pill } = renderAt(new Date(2026, 0, 2, 12))
    expect(pill).toHaveTextContent('1 day left')
    expect(pill.textContent).not.toMatch(/0 days left/)
  })

  it.each([
    ['Saturday 3 Jan 2026', new Date(2026, 0, 3, 12)],
    ['Sunday 4 Jan 2026', new Date(2026, 0, 4, 12)],
  ])('shows weekend with no digit on %s', (_name, date) => {
    const { pill } = renderAt(date)
    expect(pill).toHaveTextContent('weekend')
    expect(pill.textContent).not.toMatch(/\d/)
  })

  it('sits right after the week label, outside it', () => {
    const { label, pill } = renderAt(new Date(2026, 0, 1, 12))
    expect(label.nextElementSibling).toBe(pill)
    expect(label).not.toContainElement(pill)
    expect(label.textContent).not.toMatch(/day left|days left|weekend/)
  })

  it('uses the same neutral styling on weekdays and weekends', () => {
    const monday = renderAt(new Date(2025, 11, 29, 12)).pill.className
    cleanup()
    const friday = renderAt(new Date(2026, 0, 2, 12)).pill.className
    cleanup()
    const saturday = renderAt(new Date(2026, 0, 3, 12)).pill.className
    expect(friday).toBe(monday)
    expect(saturday).toBe(monday)
  })
})

describe('Pulse shell', () => {
  it('renders the product promise and the empty feed', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /everyone knows/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: /no updates yet/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/the first change adds the composer/i)).toBeInTheDocument()
  })

  it('labels the current state honestly', () => {
    render(<App />)

    expect(screen.getByText('0 updates')).toBeInTheDocument()
    expect(screen.getByText('quiet')).toBeInTheDocument()
  })

  it('shows the Monday-Sunday week around a midweek date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 0, 7, 12, 0))
    const { container } = render(<App />)

    expect(container.querySelector('.week-label')?.textContent).toBe(
      'This week \u00B7 5 \u2013 11 Jan',
    )
  })

  it('renders English month names whatever the browser language', () => {
    vi.stubGlobal('navigator', { ...window.navigator, language: 'pt-PT', languages: ['pt-PT'] })
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 30, 12, 0))
    const { container } = render(<App />)

    expect(container.querySelector('.week-label')?.textContent).toBe(
      'This week \u00B7 28 Sep \u2013 4 Oct',
    )
  })

  it('leaves the glance card heading without a date range', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 0, 7, 12, 0))
    render(<App />)

    const heading = screen.getByText('This week at a glance')
    expect(heading.textContent).toBe('This week at a glance')
    expect(heading.textContent).not.toMatch(/\d/)
  })
})
