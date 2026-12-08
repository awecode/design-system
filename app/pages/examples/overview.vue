<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import VisArea from '@unovis/vue/components/area'
import VisAxis from '@unovis/vue/components/axis'
import VisCrosshair from '@unovis/vue/components/crosshair'
import VisLine from '@unovis/vue/components/line'
import VisTooltip from '@unovis/vue/components/tooltip'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import { CurveType } from '@unovis/ts/types/curve'
import { invoiceAmounts } from '~/composables/useExampleInvoices'

definePageMeta({ layout: 'dashboard' })
usePageSeo({
  title: 'Overview example',
  description: 'Invoice totals for a chosen period with changes, a trend chart with a table view, and lists that need attention.'
})

// Date range, kept in the URL (?range=, plus ?from= and ?to= for a custom range) so the view
// can be shared and survives a reload. Last 30 days is the default.
const DEFAULT_PRESET: DateRangePreset = 'last-30-days'
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const route = useRoute()
const router = useRouter()
const preset = computed<DateRangePreset>({
  get: () => dateRangePresets.find(p => p.value === route.query.range)?.value ?? DEFAULT_PRESET,
  set: value => router.replace({ query: {
    ...route.query,
    range: value === DEFAULT_PRESET ? undefined : value,
    from: value === 'custom' ? route.query.from : undefined,
    to: value === 'custom' ? route.query.to : undefined
  } })
})
const customRange = computed<{ start: string, end: string } | undefined>({
  get: () => {
    const { from, to } = route.query
    return typeof from === 'string' && typeof to === 'string' && ISO_DATE.test(from) && ISO_DATE.test(to) && from <= to
      ? { start: from, end: to }
      : undefined
  },
  set: value => router.replace({ query: { ...route.query, from: value?.start, to: value?.end } })
})

// Sample data. The stored invoices are too few to chart, so the chart and the totals
// use generated invoices. Each day is seeded by its date, so the numbers never change.
// Hours are UTC to keep the example simple.
const EARLIEST = isoToDay('2024-01-01') // first day of sample data, the start of All time

function seededRandom(seed: number) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

function sampleDay(day: number) {
  if (day < EARLIEST) return []
  const random = seededRandom(day)
  // Saturday is the weekly holiday in Nepal, so little is invoiced.
  const saturday = new Date(dayToIso(day)).getUTCDay() === 6
  const count = saturday ? Math.floor(random() * 2) : 2 + Math.floor(random() * 5)
  // Slow growth, about 15% a year.
  const growth = 1 + (day - EARLIEST) / 2400
  // Office hours, 9 AM to 6 PM.
  return Array.from({ length: count }, () => ({ hour: 9 + Math.floor(random() * 9), amount: Math.round((18000 + random() * 30000) * growth) }))
}

// The current time is fixed on the server and reused on the client, so both render the same numbers.
const now = useState('overview-now', () => {
  const date = new Date()
  return { day: isoToDay(date.toISOString()), hour: date.getUTCHours() }
})

// Invoices issued on a day up to an hour. Today only counts the hours that have passed.
function invoicesOn(day: number, untilHour?: number) {
  const last = untilHour ?? (day === now.value.day ? now.value.hour : 23)
  return sampleDay(day).filter(i => i.hour <= last)
}

function summarize(list: { amount: number }[]) {
  return { count: list.length, invoiced: list.reduce((sum, i) => sum + i.amount, 0) }
}

function invoicesIn({ start, end }: DayRange, untilHour?: number) {
  const list: { amount: number }[] = []
  for (let day = start; day <= end; day++) list.push(...invoicesOn(day, untilHour))
  return list
}

const resolved = computed(() => {
  const range = resolveDateRange(preset.value, now.value.day, {
    earliest: EARLIEST,
    custom: customRange.value && {
      start: Math.max(isoToDay(customRange.value.start), EARLIEST),
      end: Math.min(isoToDay(customRange.value.end), now.value.day)
    }
  })
  // Today is compared with yesterday up to the same hour.
  return { ...range, untilHour: preset.value === 'today' ? now.value.hour : undefined }
})

const rangeText = computed(() => {
  if (preset.value !== 'custom') return dateRangePresets.find(p => p.value === preset.value)!.label
  const { start, end } = resolved.value.current
  return formatDateRange(dayToIso(start), dayToIso(end))
})

interface Bucket { label: string, title: string, count: number, invoiced: number, partial?: boolean, previous?: number }

const granularity = computed(() => dateRangeGranularity(resolved.value.current))
const hourFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', timeZone: 'UTC' })
const axisDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const axisMonth = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })
const axisMonthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const fullMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

// Buckets for the chart and table: hours, days or months (see dateRangeGranularity).
// The bucket that contains the current time is partial.
const currentBuckets = computed<Bucket[]>(() => {
  const { start, end } = resolved.value.current
  const { day: today, hour } = now.value

  if (granularity.value === 'hour') {
    const lastHour = start === today ? hour : 23
    const list = invoicesOn(start)
    return Array.from({ length: lastHour + 1 }, (_, h) => {
      const time = hourFormat.format(new Date(Date.UTC(2000, 0, 1, h)))
      const partial = start === today && h === hour
      return { label: time, title: `${formatDate(dayToIso(start))}, ${time}${partial ? ' (so far)' : ''}`, partial, ...summarize(list.filter(i => i.hour === h)) }
    })
  }

  if (granularity.value === 'day') {
    return Array.from({ length: end - start + 1 }, (_, i) => {
      const day = start + i
      const partial = day === today
      return { label: axisDay.format(new Date(dayToIso(day))), title: `${formatDate(dayToIso(day))}${partial ? ' (so far)' : ''}`, partial, ...summarize(invoicesOn(day)) }
    })
  }

  // Months, clipped to the range at both ends.
  const result: Bucket[] = []
  const first = new Date(dayToIso(start))
  const manyYears = end - start > 400
  for (let m = 0; ; m++) {
    const monthStart = Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + m, 1) / (24 * 60 * 60 * 1000)
    if (monthStart > end) break
    const monthEnd = Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + m + 1, 0) / (24 * 60 * 60 * 1000)
    const date = new Date(dayToIso(monthStart))
    const partial = monthStart <= today && today < monthEnd && end === today
    result.push({
      label: (manyYears ? axisMonthYear : axisMonth).format(date),
      title: `${fullMonth.format(date)}${partial ? ' (to date)' : ''}`,
      partial,
      ...summarize(invoicesIn({ start: Math.max(monthStart, start), end: Math.min(monthEnd, end) }))
    })
  }
  return result
})

// The same buckets in the range before, matched by position, for the comparison line.
// They are whole hours, days or months, clipped to that range like the current ones.
const buckets = computed<Bucket[]>(() => {
  const previous = resolved.value.previous
  if (!previous) return currentBuckets.value
  const first = new Date(dayToIso(previous.start))
  return currentBuckets.value.map((bucket, i) => {
    let list: { amount: number }[]
    if (granularity.value === 'hour') {
      list = invoicesOn(previous.start, 23).filter(inv => inv.hour === i)
    } else if (granularity.value === 'day') {
      list = previous.start + i <= previous.end ? invoicesOn(previous.start + i) : []
    } else {
      const monthStart = Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + i, 1) / (24 * 60 * 60 * 1000)
      const monthEnd = Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + i + 1, 0) / (24 * 60 * 60 * 1000)
      list = monthStart <= previous.end ? invoicesIn({ start: Math.max(monthStart, previous.start), end: Math.min(monthEnd, previous.end) }) : []
    }
    return { ...bucket, previous: summarize(list).invoiced }
  })
})

// The earlier range's name, from the comparison label: "vs previous 30 days" becomes "Previous 30 days".
const comparedWith = computed(() => {
  const period = resolved.value.compareLabel?.replace(/^vs (the )?/, '')
  return period && `${period.charAt(0).toUpperCase()}${period.slice(1)}`
})

const npr = (value: number) => formatCurrency(value, 'NPR', 0)
const compactNpr = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 })

// Each tile compares with the range before. Change shows an arrow and a sign, not just color.
// All time has nothing to compare with, so its tiles say where the data starts instead.
const kpis = computed(() => {
  const { current, previous, untilHour } = resolved.value
  // An average of no invoices is not zero, so it stays undefined and shows as "None".
  const totals = (list: { amount: number }[]) => {
    const { count, invoiced } = summarize(list)
    return { count, invoiced, average: count ? invoiced / count : undefined }
  }
  const nowTotals = totals(invoicesIn(current, untilHour))
  const before = previous ? totals(invoicesIn(previous, untilHour)) : undefined
  // Under each value: the change, or a note when there is nothing to compare with.
  // A change from zero has no honest percentage, so it says the earlier period had none.
  const noneBefore = `${comparedWith.value}: none`
  const since = `Since ${formatDate(dayToIso(EARLIEST))}`
  const compare = (key: 'count' | 'invoiced' | 'average') => {
    if (!before) return { note: since }
    const a = nowTotals[key]
    const b = before[key]
    if (!b) return { note: noneBefore }
    return { change: a === undefined ? undefined : (a - b) / b }
  }
  return [
    { label: 'Invoiced', value: npr(nowTotals.invoiced), ...compare('invoiced') },
    { label: 'Invoices issued', value: nowTotals.count.toLocaleString('en-IN'), ...compare('count') },
    { label: 'Average invoice', value: nowTotals.average === undefined ? 'None' : npr(nowTotals.average), ...compare('average') }
  ]
})
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' })

// Chart: the range, with the range before as a faint line (halfway between the two border colors) so the trend has something to be read against.
// The legend names both. All time has no range before, so it shows one line and no legend.
const x = (_: Bucket, i: number) => i
const y = (b: Bucket) => b.invoiced
const yPrevious = (b: Bucket) => b.previous
// Straight segments: smoothing would suggest values between the points that aren't in the data.
const curveType = CurveType.Linear
// A bucket in progress would read as a sudden drop, so the line into it is dashed.
const partialFrom = computed(() => buckets.value.findIndex(b => b.partial))
const ySolid = (b: Bucket, i: number) => partialFrom.value === -1 || i < partialFrom.value ? b.invoiced : undefined
const yDashed = (b: Bucket, i: number) => partialFrom.value !== -1 && i >= partialFrom.value - 1 ? b.invoiced : undefined
// At most about 8 labels, counted back from the latest bucket.
const xTickValues = computed(() => {
  const count = buckets.value.length
  const step = Math.max(1, Math.ceil(count / 8))
  return buckets.value.map((_, i) => i).filter(i => (count - 1 - i) % step === 0)
})
const xTickFormat = (i: number) => buckets.value[i]?.label ?? ''
const yTickFormat = (v: number) => `Rs ${compactNpr.format(v)}`
const tooltip = (b: Bucket) => `<p class="text-xs text-muted">${b.title}</p><p class="font-medium tabular-nums">${npr(b.invoiced)}</p><p class="text-xs text-muted">${pluralize(b.count, 'invoice', 'invoices')}</p>${b.previous === undefined ? '' : `<p class="mt-1 text-xs text-muted">${comparedWith.value}: <span class="tabular-nums">${npr(b.previous)}</span></p>`}`

// The same data as a table, for screen readers and anyone who wants exact numbers.
const showTable = ref(false)
const tableColumns = computed<TableColumn<Bucket>[]>(() => [
  { accessorKey: 'title', header: () => ({ hour: 'Hour', day: 'Date', month: 'Month' })[granularity.value] },
  { accessorKey: 'count', header: 'Invoices', meta: { class: { th: 'text-right', td: 'text-right tabular-nums' } } },
  { accessorKey: 'invoiced', header: 'Invoiced', cell: ({ row }) => npr(row.original.invoiced), meta: { class: { th: 'text-right', td: 'text-right tabular-nums' } } },
  ...(comparedWith.value
    ? [{ accessorKey: 'previous', header: comparedWith.value, cell: ({ row }) => npr(row.original.previous ?? 0), meta: { class: { th: 'text-right', td: 'text-right tabular-nums' } } } satisfies TableColumn<Bucket>]
    : [])
])

// Lists use the real invoices in the store, so they link to pages that exist.
const { invoices } = useExampleInvoices()
const awaiting = computed(() => invoices.value
  .filter(i => i.status === 'Issued')
  .map(i => ({ ...i, ...invoiceAmounts(i) }))
  .filter(i => i.due > 0)
  .sort((a, b) => a.date.localeCompare(b.date)) // oldest first: most urgent
  .slice(0, 5))
const recentPayments = computed(() => invoices.value
  .flatMap(i => i.payments.map((p, index) => ({ ...p, key: `${i.id}-${index}`, invoiceId: i.id, partyName: i.partyName })))
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 5))
</script>

<template>
  <UDashboardPanel
    id="overview"
    role="main"
  >
    <template #header>
      <UDashboardNavbar title="Dashboard">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <!-- The date range is the page's only filter, so it sits in the top bar instead of a toolbar. -->
        <template #right>
          <DateRangeFilter
            v-model="preset"
            v-model:range="customRange"
            :min="dayToIso(EARLIEST)"
            :max="dayToIso(now.day)"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="w-full max-w-7xl space-y-6">
        <section aria-labelledby="kpi-heading">
          <h2
            id="kpi-heading"
            class="sr-only"
          >
            Key figures: {{ rangeText }}
          </h2>
          <div class="grid gap-4 sm:grid-cols-3">
            <UCard
              v-for="kpi in kpis"
              :key="kpi.label"
            >
              <p class="text-sm text-muted">
                {{ kpi.label }}
              </p>
              <p class="mt-1 text-2xl font-semibold tabular-nums text-highlighted">
                {{ kpi.value }}
              </p>
              <p
                v-if="kpi.change !== undefined"
                class="mt-1 flex items-center gap-1 text-sm"
              >
                <span
                  class="inline-flex items-center gap-1 font-medium tabular-nums"
                  :class="kpi.change > 0 ? 'text-success' : kpi.change < 0 ? 'text-error' : 'text-muted'"
                >
                  <UIcon
                    :name="kpi.change > 0 ? 'i-lucide-trending-up' : kpi.change < 0 ? 'i-lucide-trending-down' : 'i-lucide-minus'"
                    class="size-4"
                  />
                  {{ percent.format(kpi.change) }}
                </span>
                <span class="text-muted">{{ resolved.compareLabel }}</span>
              </p>
              <p
                v-else-if="kpi.note"
                class="mt-1 text-sm text-muted"
              >
                {{ kpi.note }}
              </p>
            </UCard>
          </div>
        </section>

        <UCard>
          <template #header>
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="font-medium text-highlighted">
                  Invoiced
                </h2>
                <p class="text-sm text-muted">
                  {{ rangeText }}, by {{ granularity }}. Sample data.
                </p>
                <!-- Names the two lines. Hidden from screen readers with the chart, since the table has the same columns. -->
                <ul
                  v-if="comparedWith && !showTable"
                  aria-hidden="true"
                  class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted"
                >
                  <li class="flex items-center gap-1.5">
                    <span class="h-0.5 w-4 rounded-full bg-primary" />{{ rangeText }}
                  </li>
                  <li class="flex items-center gap-1.5">
                    <span class="h-0.5 w-4 rounded-full bg-[color-mix(in_oklch,var(--ui-border-accented),var(--ui-border))]" />{{ comparedWith }}
                  </li>
                </ul>
              </div>
              <UButton
                :icon="showTable ? 'i-lucide-chart-area' : 'i-lucide-table'"
                :label="showTable ? 'Show chart' : 'Show table'"
                color="neutral"
                variant="ghost"
                size="sm"
                @click="showTable = !showTable"
              />
            </div>
          </template>

          <!-- The table is always there for screen readers; the chart is hidden from them. -->
          <UTable
            :data="buckets"
            :columns="tableColumns"
            :caption="`Invoiced: ${rangeText}`"
            :class="showTable ? 'max-h-72' : 'sr-only'"
            sticky
          />
          <!-- Unovis renders in the browser only. The fallback keeps the same height, so nothing shifts. -->
          <ClientOnly v-if="!showTable">
            <VisXYContainer
              :data="buckets"
              :height="288"
              :padding="{ top: 8 }"
              class="overview-chart"
              aria-hidden="true"
            >
              <VisLine
                v-if="comparedWith"
                :x="x"
                :y="yPrevious"
                color="color-mix(in oklch, var(--ui-border-accented), var(--ui-border))"
                :line-width="1.5"
                :curve-type="curveType"
              />
              <VisArea
                :x="x"
                :y="y"
                color="var(--ui-primary)"
                :opacity="0.1"
                :curve-type="curveType"
              />
              <VisLine
                :x="x"
                :y="ySolid"
                color="var(--ui-primary)"
                :line-width="2"
                :curve-type="curveType"
              />
              <VisLine
                v-if="partialFrom !== -1"
                :x="x"
                :y="yDashed"
                color="var(--ui-primary)"
                :line-width="2"
                :line-dash-array="[4, 4]"
                :curve-type="curveType"
              />
              <VisAxis
                type="x"
                :tick-values="xTickValues"
                :tick-format="xTickFormat"
                :grid-line="false"
                :domain-line="false"
              />
              <VisAxis
                type="y"
                :num-ticks="4"
                :tick-format="yTickFormat"
                :domain-line="false"
                :tick-line="false"
              />
              <VisCrosshair
                color="var(--ui-primary)"
                :template="tooltip"
              />
              <VisTooltip />
            </VisXYContainer>
            <template #fallback>
              <div class="h-72" />
            </template>
          </ClientOnly>
        </UCard>

        <div class="grid gap-6 lg:grid-cols-2">
          <UCard :ui="{ body: 'p-0 sm:p-0' }">
            <template #header>
              <div class="flex items-center justify-between gap-4">
                <h2 class="font-medium text-highlighted">
                  Awaiting payment
                </h2>
                <ULink
                  to="/examples/invoices?view=unpaid"
                  class="text-sm text-primary underline"
                >
                  View all unpaid invoices
                </ULink>
              </div>
            </template>
            <ul
              v-if="awaiting.length"
              class="divide-y divide-default"
            >
              <li
                v-for="invoice in awaiting"
                :key="invoice.id"
                class="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 text-sm"
              >
                <div class="min-w-0">
                  <ULink
                    :to="`/examples/invoices/${invoice.id}`"
                    raw
                    class="font-medium text-primary hover:underline"
                  >
                    {{ invoice.id }}
                  </ULink>
                  <span class="ms-2 text-highlighted">{{ invoice.partyName }}</span>
                  <p class="text-muted">
                    {{ invoice.state }}, issued {{ formatDate(invoice.date) }}
                  </p>
                </div>
                <div class="text-right shrink-0">
                  <p class="font-medium tabular-nums text-highlighted">
                    {{ formatCurrency(invoice.due, 'NPR') }}
                  </p>
                  <p class="text-muted">
                    balance due
                  </p>
                </div>
              </li>
            </ul>
            <UEmpty
              v-else
              icon="i-lucide-circle-check"
              title="Nothing to collect"
              description="Every issued invoice is paid."
            />
          </UCard>

          <UCard :ui="{ body: 'p-0 sm:p-0' }">
            <template #header>
              <h2 class="font-medium text-highlighted">
                Recent payments
              </h2>
            </template>
            <ul
              v-if="recentPayments.length"
              class="divide-y divide-default"
            >
              <li
                v-for="payment in recentPayments"
                :key="payment.key"
                class="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 text-sm"
              >
                <div class="min-w-0">
                  <ULink
                    :to="`/examples/invoices/${payment.invoiceId}`"
                    raw
                    class="font-medium text-primary hover:underline"
                  >
                    {{ payment.invoiceId }}
                  </ULink>
                  <span class="ms-2 text-highlighted">{{ payment.partyName }}</span>
                  <p class="text-muted">
                    {{ payment.method }}, {{ formatDate(payment.date) }}
                  </p>
                </div>
                <p class="font-medium tabular-nums text-highlighted shrink-0">
                  {{ formatCurrency(payment.amount, 'NPR') }}
                </p>
              </li>
            </ul>
            <UEmpty
              v-else
              icon="i-lucide-banknote"
              title="No payments yet"
              description="Payments you record on invoices will show up here."
            />
          </UCard>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>

<style scoped>
/* Unovis reads its colors from CSS variables. Map them to Nuxt UI tokens so light and dark mode follow the theme. */
.overview-chart {
  --vis-axis-grid-color: var(--ui-border);
  --vis-axis-tick-color: var(--ui-border);
  --vis-axis-tick-label-color: var(--ui-text-muted);
  --vis-axis-tick-label-font-size: 12px;
  --vis-crosshair-line-stroke-color: var(--ui-primary);
  --vis-crosshair-circle-stroke-color: var(--ui-bg);
  --vis-tooltip-background-color: var(--ui-bg);
  --vis-tooltip-border-color: var(--ui-border);
  --vis-tooltip-text-color: var(--ui-text-highlighted);
  --vis-font-family: inherit;
}
</style>
