// Formatting helpers that follow the Formatting guidelines.

// Absolute dates as "Oct 12, 2024". Dates are stored as UTC "YYYY-MM-DD" strings.
export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(value))
}

// Exact financial values with two decimals, e.g. "$1,000.00".
export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

// Singular only for exactly 1, plural for everything else (including 0).
export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
