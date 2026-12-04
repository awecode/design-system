// Formatting helpers that follow the Formatting guidelines.

// Absolute dates as "Oct 12, 2024". Dates are stored as UTC "YYYY-MM-DD" strings.
export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(value))
}

// Date ranges in the same format, sharing the year when both dates are in it:
// "Nov 05 – Dec 04, 2026", "Dec 15, 2025 – Jan 04, 2026", or one date when they are the same.
export function formatDateRange(start: string, end: string) {
  if (start === end) return formatDate(start)
  if (start.slice(0, 4) === end.slice(0, 4)) return `${formatDate(start).slice(0, -6)} – ${formatDate(end)}`
  return `${formatDate(start)} – ${formatDate(end)}`
}

// Exact financial values with two decimals, e.g. "$1,000.00" or "Rs 1,23,456.00".
// NPR and INR use Indian digit grouping (lakh, crore).
// Pass decimals = 0 for whole-number summaries, e.g. dashboard totals ("$1,000").
export function formatCurrency(value: number, currency = 'USD', decimals = 2) {
  const locale = currency === 'NPR' || currency === 'INR' ? 'en-IN' : 'en-US'
  return new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
}

// Singular only for exactly 1, plural for everything else (including 0).
export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
