// Date range presets for filters. See the "Date range filters" guideline.
// Days are UTC day numbers (days since 1970-01-01), inclusive at both ends, so ranges
// can be compared and shifted with plain arithmetic.

export type DateRangePreset = 'all-time' | 'today' | 'yesterday' | 'last-7-days' | 'last-30-days' | 'last-90-days'
  | 'last-12-months' | 'this-week' | 'this-month' | 'this-year' | 'custom'

// Groups for the dropdown: custom, all time, single days, rolling ranges, calendar ranges.
// Custom comes first so it is always in view: the list is taller than the dropdown.
// An app may reorder presets within a group by how often its users pick them, and leave out
// presets that make no sense for its data.
export const dateRangePresetGroups: { value: DateRangePreset, label: string }[][] = [
  [{ value: 'custom', label: 'Custom…' }],
  [{ value: 'all-time', label: 'All time' }],
  [{ value: 'today', label: 'Today' }, { value: 'yesterday', label: 'Yesterday' }],
  [
    { value: 'last-7-days', label: 'Last 7 days' },
    { value: 'last-30-days', label: 'Last 30 days' },
    { value: 'last-90-days', label: 'Last 90 days' },
    { value: 'last-12-months', label: 'Last 12 months' }
  ],
  [
    { value: 'this-week', label: 'This week' },
    { value: 'this-month', label: 'This month' },
    { value: 'this-year', label: 'This year' }
  ]
]

export const dateRangePresets = dateRangePresetGroups.flat()

export interface DayRange { start: number, end: number }

export interface ResolvedDateRange {
  current: DayRange
  // The range to compare with. None for All time.
  previous?: DayRange
  // Text after the change, e.g. "vs previous 30 days".
  compareLabel?: string
}

const DAY_MS = 24 * 60 * 60 * 1000

export const isoToDay = (iso: string) => Math.floor(Date.parse(iso) / DAY_MS)
export const dayToIso = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10)

// The same date `months` months away, clamped to the end of a shorter month (Mar 31 - 1 month = Feb 28).
function shiftMonths(day: number, months: number) {
  const date = new Date(day * DAY_MS)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + months
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)) / DAY_MS
}

function startOfMonth(day: number) {
  const date = new Date(day * DAY_MS)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / DAY_MS
}

// Rolling range: compare with the same number of days right before it.
function rolling(start: number, end: number, compareLabel: string): ResolvedDateRange {
  const length = end - start + 1
  return { current: { start, end }, previous: { start: start - length, end: start - 1 }, compareLabel }
}

// Calendar ranges ("This month") are compared with the same span so far of the period before,
// e.g. Dec 1 to 4 with Nov 1 to 4, so an early date in the period does not look like a drop.
// Weeks start on Sunday, the first working day in Nepal.
export function resolveDateRange(preset: DateRangePreset, today: number, options: { earliest: number, custom?: DayRange }): ResolvedDateRange {
  switch (preset) {
    case 'all-time':
      return { current: { start: options.earliest, end: today } }
    case 'today':
      return { current: { start: today, end: today }, previous: { start: today - 1, end: today - 1 }, compareLabel: 'vs yesterday, same time' }
    case 'yesterday':
      return rolling(today - 1, today - 1, 'vs the day before')
    case 'last-7-days':
      return rolling(today - 6, today, 'vs previous 7 days')
    case 'last-30-days':
      return rolling(today - 29, today, 'vs previous 30 days')
    case 'last-90-days':
      return rolling(today - 89, today, 'vs previous 90 days')
    case 'last-12-months': {
      // The current month so far and the 11 whole months before it, so monthly charts show whole months.
      const start = shiftMonths(startOfMonth(today), -11)
      return { current: { start, end: today }, previous: { start: shiftMonths(start, -12), end: shiftMonths(today, -12) }, compareLabel: 'vs previous 12 months' }
    }
    case 'this-week': {
      const start = today - new Date(today * DAY_MS).getUTCDay()
      return { current: { start, end: today }, previous: { start: start - 7, end: today - 7 }, compareLabel: 'vs same days last week' }
    }
    case 'this-month': {
      const start = startOfMonth(today)
      return { current: { start, end: today }, previous: { start: shiftMonths(start, -1), end: shiftMonths(today, -1) }, compareLabel: 'vs same days last month' }
    }
    case 'this-year': {
      const start = Date.UTC(new Date(today * DAY_MS).getUTCFullYear(), 0, 1) / DAY_MS
      return { current: { start, end: today }, previous: { start: shiftMonths(start, -12), end: shiftMonths(today, -12) }, compareLabel: 'vs same days last year' }
    }
    case 'custom': {
      const { start, end } = options.custom ?? { start: today - 29, end: today }
      const length = end - start + 1
      return rolling(start, end, `vs previous ${length === 1 ? 'day' : `${length} days`}`)
    }
  }
}

// Chart granularity: hours for a single day, days up to about a quarter, months beyond.
export function dateRangeGranularity({ start, end }: DayRange): 'hour' | 'day' | 'month' {
  const length = end - start + 1
  if (length === 1) return 'hour'
  if (length <= 92) return 'day'
  return 'month'
}
