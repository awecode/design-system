// Formatting helpers that follow the Formatting guidelines.

// Absolute dates as "Oct 12, 2024". Dates are stored as UTC "YYYY-MM-DD" strings.
export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(value))
}

// Exact financial values with two decimals, e.g. "$1,000.00" or "Rs 1,23,456.00".
// NPR and INR use Indian digit grouping (lakh, crore).
export function formatCurrency(value: number, currency = 'USD') {
  const locale = currency === 'NPR' || currency === 'INR' ? 'en-IN' : 'en-US'
  return new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).format(value)
}

// Singular only for exactly 1, plural for everything else (including 0).
export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
