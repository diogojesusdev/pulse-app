import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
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
      'This week \u00B7 5 Jan \u2013 11 Jan',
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
