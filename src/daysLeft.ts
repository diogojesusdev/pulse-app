export function daysLeftLabel(today: Date): string {
  const day = today.getDay()
  if (day === 0 || day === 6) return 'weekend'
  const left = 6 - day
  return left === 1 ? '1 day left' : `${left} days left`
}
