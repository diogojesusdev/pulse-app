const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function dayMonth(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`
}

// Monday-Sunday range of the local week containing `now`, e.g. "5 – 11 Jan" or "28 Dec – 3 Jan".
export function weekRangeLabel(now: Date): string {
  const daysSinceMonday = (now.getDay() + 6) % 7
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday)
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)
  const start = monday.getMonth() === sunday.getMonth() ? `${monday.getDate()}` : dayMonth(monday)
  return `${start} \u2013 ${dayMonth(sunday)}`
}
