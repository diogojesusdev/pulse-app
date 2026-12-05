import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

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
})
