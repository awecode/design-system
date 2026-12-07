<script setup lang="ts">
import type { ContextMenuItem, DropdownMenuItem, TableColumn, TableRow, TabsItem } from '@nuxt/ui'
import { refDebounced, useMagicKeys } from '@vueuse/core'
import { getLocalTimeZone, parseDate, today, type CalendarDate } from '@internationalized/date'
import { orderStatuses, orderStatusMeta, paymentMethods, paymentStatuses, paymentStatusColors, type Order, type OrderStatus, type PaymentStatus } from '~/composables/useExampleOrders'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Orders example' })

const { orders, remove } = useExampleOrders()
const toast = useToast()
const undoToast = useUndoToast()

// Simulated initial fetch: show the table loading state, never an empty state, while pending.
const loading = ref(true)
onMounted(() => setTimeout(() => (loading.value = false), 800))

// Sub-lists, kept in the URL (?view=) so back/forward and shared links work.
const views = [
  { value: 'all', label: 'All', statuses: [...orderStatuses], emptyTitle: 'No orders yet', emptyDescription: 'Orders you create will show up here.' },
  { value: 'todo', label: 'To-do', statuses: ['Pending', 'Processing'], emptyTitle: 'All caught up', emptyDescription: 'Pending and processing orders will show up here.' },
  { value: 'completed', label: 'Completed', statuses: ['Delivered'], emptyTitle: 'No completed orders yet', emptyDescription: 'Delivered orders will show up here.' }
] as const satisfies readonly { value: string, label: string, statuses: readonly OrderStatus[], emptyTitle: string, emptyDescription: string }[]
type ViewValue = typeof views[number]['value']

const route = useRoute()
const router = useRouter()
const view = computed<ViewValue>({
  get: () => views.find(v => v.value === route.query.view)?.value ?? 'all',
  set: value => router.push({ query: { ...route.query, view: value === 'all' ? undefined : value } })
})
const currentView = computed(() => views.find(v => v.value === view.value)!)

const viewTabs = computed<TabsItem[]>(() => views.map(v => ({
  label: v.label,
  value: v.value,
  count: loading.value ? undefined : orders.value.filter(o => (v.statuses as readonly OrderStatus[]).includes(o.status)).length
})))

// Search, filters and page start from the URL, so Back from an order brings them back.
const { param, sync } = useListQuery()

function paramDate(key: string) {
  try {
    const value = param(key)
    return value ? parseDate(value) : undefined
  } catch {
    return undefined
  }
}

// Filters. Search is debounced by 300ms as if each change queried the server.
const search = ref(param('q') ?? '')
const debouncedSearch = refDebounced(search, 300)

// The status filter only offers statuses in the current sub-list, and hides when there is just one.
const status = ref<OrderStatus | 'all'>(orderStatuses.find(s => s === param('status')) ?? 'all')
const viewStatuses = computed<readonly OrderStatus[]>(() => currentView.value.statuses)
const statusItems = computed(() => [
  { label: 'All order statuses', value: 'all', icon: 'i-lucide-list-filter' },
  ...viewStatuses.value.map(s => ({ label: s, value: s, icon: orderStatusMeta[s].icon }))
])
watch(view, () => (status.value = 'all'))

const payment = ref<PaymentStatus | 'all'>(paymentStatuses.find(s => s === param('payment')) ?? 'all')
const paymentItems = [
  { label: 'All payments', value: 'all' },
  ...paymentStatuses.map(s => ({ label: s, value: s }))
]

// Date range filter. An empty range means all dates.
interface DateRange { start: CalendarDate | undefined, end: CalendarDate | undefined }
const dateRange = shallowRef<DateRange>({ start: paramDate('from'), end: paramDate('to') })

const now = today(getLocalTimeZone())
const datePresets: { label: string, range: () => DateRange }[] = [
  { label: 'Today', range: () => ({ start: now, end: now }) },
  { label: 'Yesterday', range: () => ({ start: now.subtract({ days: 1 }), end: now.subtract({ days: 1 }) }) },
  { label: 'Last 7 days', range: () => ({ start: now.subtract({ days: 6 }), end: now }) },
  { label: 'Last 30 days', range: () => ({ start: now.subtract({ days: 29 }), end: now }) },
  { label: 'This month', range: () => ({ start: now.set({ day: 1 }), end: now }) },
  { label: 'This year', range: () => ({ start: now.set({ month: 1, day: 1 }), end: now }) },
  { label: 'All time', range: () => ({ start: undefined, end: undefined }) }
]

function isPresetActive(preset: typeof datePresets[number]) {
  const { start, end } = preset.range()
  return dateRange.value.start?.toString() === start?.toString() && dateRange.value.end?.toString() === end?.toString()
}

const dateLabel = computed(() => {
  const { start, end } = dateRange.value
  if (!start) return 'All dates'
  const preset = datePresets.find(isPresetActive)
  if (preset) return preset.label
  return end ? `${formatDate(start.toString())} – ${formatDate(end.toString())}` : formatDate(start.toString())
})

const hasFilters = computed(() => !!debouncedSearch.value || status.value !== 'all' || payment.value !== 'all' || !!dateRange.value.start)

// Small screens: filters move into a drawer behind a "Filters" button showing the active count.
// Each active filter also shows below the toolbar with a button to remove it, so the count
// isn't the only sign of what is applied.
const filtersOpen = ref(false)
const activeFilters = computed(() => [
  ...(status.value !== 'all' ? [{ label: status.value, icon: orderStatusMeta[status.value].icon, remove: () => { status.value = 'all' } }] : []),
  ...(payment.value !== 'all' ? [{ label: `Payment: ${payment.value}`, icon: 'i-lucide-credit-card', remove: () => { payment.value = 'all' } }] : []),
  ...(dateRange.value.start ? [{ label: dateLabel.value, icon: 'i-lucide-calendar', remove: () => { dateRange.value = { start: undefined, end: undefined } } }] : [])
])
const activeFilterCount = computed(() => activeFilters.value.length)

// The removed button disappears, so move focus to the next filter, or to the Filters button.
const activeFiltersBar = useTemplateRef<HTMLElement>('activeFiltersBar')
async function removeFilter(index: number) {
  activeFilters.value[index]?.remove()
  await nextTick()
  const remaining = activeFiltersBar.value?.querySelectorAll('button')
  const target = remaining?.[Math.min(index, remaining.length - 1)] ?? document.getElementById('orders-filters-button')
  target?.focus()
}

// The drawer only holds the filters, so its Clear leaves the search text alone.
function clearDrawerFilters() {
  status.value = 'all'
  payment.value = 'all'
  dateRange.value = { start: undefined, end: undefined }
}

function clearFilters() {
  search.value = ''
  clearDrawerFilters()
}

const filtered = computed(() => {
  const q = debouncedSearch.value.trim().toLowerCase()
  // Order dates and CalendarDate.toString() are both YYYY-MM-DD, so string comparison works.
  const from = dateRange.value.start?.toString()
  const to = (dateRange.value.end ?? dateRange.value.start)?.toString()
  return orders.value.filter(o =>
    viewStatuses.value.includes(o.status)
    && (status.value === 'all' || o.status === status.value)
    && (payment.value === 'all' || o.paymentStatus === payment.value)
    && (!from || (o.date >= from && o.date <= to!))
    && (!q || [o.id, o.customer, o.email].some(v => v.toLowerCase().includes(q)))
  )
})

// Traditional pagination, per the "Pagination vs. infinite scroll" guideline.
const pageSize = 10
const page = ref(Math.max(1, Number.parseInt(param('page') ?? '') || 1))

// Newest first by default. Date, Customer and Total headers toggle sorting. The table only
// holds the current page, so the whole filtered list is sorted here, before paging.
const sortParam = param('sort')?.match(/^(-?)(date|customer|total)$/)
const sorting = ref<{ id: string, desc: boolean }[]>([sortParam ? { id: sortParam[2]!, desc: !!sortParam[1] } : { id: 'date', desc: true }])
const sorted = computed(() => {
  const sort = sorting.value[0]
  if (!sort) return filtered.value
  const key = sort.id as 'date' | 'customer' | 'total'
  const direction = sort.desc ? -1 : 1
  return [...filtered.value].sort((a, b) => direction * (key === 'total' ? a.total - b.total : a[key].localeCompare(b[key])))
})
const sortableHeader = useSortableHeader()

watch([view, debouncedSearch, status, payment, dateRange, sorting], () => (page.value = 1))

sync(() => ({
  q: debouncedSearch.value || undefined,
  status: status.value === 'all' ? undefined : status.value,
  payment: payment.value === 'all' ? undefined : payment.value,
  from: dateRange.value.start?.toString(),
  to: dateRange.value.end?.toString(),
  page: page.value === 1 ? undefined : String(page.value),
  sort: sortValue(sorting.value[0])
}))

function sortValue(sort: { id: string, desc: boolean } | undefined) {
  const value = sort && `${sort.desc ? '-' : ''}${sort.id}`
  return value === '-date' ? undefined : value
}

// Tell the order page which list it was opened from, for its previous and next.
const listContext = useOrderListContext()
watchEffect(() => {
  if (route.path !== '/examples/orders') return
  listContext.value = { path: route.fullPath, ids: sorted.value.map(o => o.id) }
})

// Announced to screen readers when filters, search or the page change (WCAG 4.1.3).
// The region is always on the page, since screen readers only read changes to one that exists.
const resultStatus = computed(() => {
  if (loading.value) return ''
  if (filtered.value.length) return `Showing ${rangeStart.value}–${rangeEnd.value} of ${pluralize(filtered.value.length, 'order', 'orders')}`
  return hasFilters.value ? 'No orders match your filters' : currentView.value.emptyTitle
})
const rows = computed(() => sorted.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const rangeStart = computed(() => filtered.value.length ? (page.value - 1) * pageSize + 1 : 0)
const rangeEnd = computed(() => Math.min(page.value * pageSize, filtered.value.length))

// Fixed widths on the narrow columns keep the layout steady while filtering; Customer takes the rest.
const columns: TableColumn<Order>[] = [
  { id: 'select', meta: { class: { th: 'w-10' } } },
  { accessorKey: 'id', header: 'Order', meta: { class: { th: 'w-32' } } },
  { accessorKey: 'customer', header: sortableHeader<Order>('Customer'), meta: { class: { td: 'max-w-80' } } },
  { accessorKey: 'status', header: 'Status', meta: { class: { th: 'w-36' } } },
  { accessorKey: 'paymentStatus', header: 'Payment', meta: { class: { th: 'w-32' } } },
  { accessorKey: 'date', header: sortableHeader<Order>('Date'), cell: ({ row }) => formatDate(row.original.date), meta: { class: { th: 'w-36' } } },
  {
    accessorKey: 'total',
    header: sortableHeader<Order>('Total', 'right'),
    cell: ({ row }) => formatCurrency(row.original.total),
    meta: { class: { th: 'w-32 text-right', td: 'text-right tabular-nums' } }
  },
  { id: 'actions', header: () => h('span', { class: 'sr-only' }, 'Actions'), meta: { class: { th: 'w-16' } } }
]

const hovered = ref<Order>()

// Bulk selection, keyed by order id so it survives page changes. Rows that leave
// the results (filtered out, moved to another sub-list, or deleted) are deselected.
const rowSelection = ref<Record<string, boolean>>({})
const selectedIds = computed(() => Object.keys(rowSelection.value).filter(id => rowSelection.value[id]))
const selectedOrders = computed(() => orders.value.filter(o => rowSelection.value[o.id]))

watch(filtered, (list) => {
  const visible = new Set(list.map(o => o.id))
  if (selectedIds.value.some(id => !visible.has(id))) {
    rowSelection.value = Object.fromEntries(selectedIds.value.filter(id => visible.has(id)).map(id => [id, true]))
  }
})

function clearSelection() {
  rowSelection.value = {}
}

function selectAllMatching() {
  rowSelection.value = Object.fromEntries(filtered.value.map(o => [o.id, true]))
}

// Shift-click selects every row between the last clicked checkbox and this one.
const { shift } = useMagicKeys()
let lastToggledIndex: number | undefined
function toggleRow(row: TableRow<Order>, value: boolean) {
  if (shift?.value && lastToggledIndex !== undefined) {
    const from = Math.min(lastToggledIndex, row.index)
    const to = Math.max(lastToggledIndex, row.index)
    const ids = rows.value.slice(from, to + 1).map(o => o.id)
    rowSelection.value = { ...rowSelection.value, ...Object.fromEntries(ids.map(id => [id, value])) }
  } else {
    row.toggleSelected(value)
  }
  lastToggledIndex = row.index
}

const pluralOrders = (count: number) => pluralize(count, 'order', 'orders')

// Bulk changes apply immediately and offer Undo, like single-row delete.
function bulkUpdate<K extends 'status' | 'paymentStatus'>(key: K, value: Order[K]) {
  const changed = selectedOrders.value.filter(o => o[key] !== value)
  if (!changed.length) return
  const previous = changed.map(o => [o, o[key]] as const)
  changed.forEach(o => (o[key] = value))
  undoToast.add({
    title: `${pluralOrders(changed.length)} marked ${value}`,
    icon: key === 'status' ? orderStatusMeta[value as OrderStatus].icon : 'i-lucide-credit-card'
  }, () => previous.forEach(([o, v]) => (o[key] = v)))
}

const bulkStatusItems = computed<DropdownMenuItem[]>(() => orderStatuses.map(s => ({
  label: s,
  icon: orderStatusMeta[s].icon,
  onSelect: () => bulkUpdate('status', s)
})))

const bulkPaymentItems = computed<DropdownMenuItem[]>(() => paymentStatuses.map(s => ({
  label: s,
  onSelect: () => bulkUpdate('paymentStatus', s)
})))

function deleteSelected() {
  const list = selectedOrders.value
  // Undo in reverse so each order goes back to its original position.
  const undos = list.map(o => remove(o.id)).reverse()
  if (hovered.value && rowSelection.value[hovered.value.id]) hovered.value = undefined
  undoToast.add({ title: `${pluralOrders(list.length)} deleted`, icon: 'i-lucide-trash-2' }, () => undos.forEach(undo => undo()))
}

function exportSelected() {
  const list = selectedOrders.value
  const header = ['Order', 'Customer', 'Email', 'Date', 'Status', 'Payment', 'Total']
  const lines = list.map(o => [o.id, o.customer, o.email, o.date, o.status, o.paymentStatus, o.total.toFixed(2)])
  const csv = [header, ...lines].map(cells => cells.map(c => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  link.download = 'orders.csv'
  link.click()
  URL.revokeObjectURL(link.href)
  toast.add({ title: `Exported ${pluralOrders(list.length)}`, icon: 'i-lucide-download' })
}

// Delete applies immediately and offers Undo, per the "Destructive actions" guideline.
function deleteOrder(order: Order) {
  if (hovered.value?.id === order.id) hovered.value = undefined
  const undo = remove(order.id)
  undoToast.add({ title: `${order.id} deleted`, icon: 'i-lucide-trash-2' }, undo)
}

// The ⋯ menu and the right-click menu share the same actions, order, and shortcuts.
const singleKeys = useSingleKeyShortcuts()

function rowActions(order: Order): DropdownMenuItem[][] {
  return [
    [
      { label: 'Preview', icon: 'i-lucide-eye', onSelect: () => openPreview(order) },
      { label: 'Edit', icon: 'i-lucide-pencil', kbds: singleKeys.kbds(['E']), to: `/examples/orders/${order.id}/edit` }
    ],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', kbds: ['meta', 'backspace'], onSelect: () => deleteOrder(order) }]
  ]
}

// Read-only preview in a slide-over, opened from the row menu.
const previewOrder = ref<Order>()
const previewOpen = ref(false)
function openPreview(order: Order) {
  previewOrder.value = order
  previewOpen.value = true
}
const previewPaymentMethod = computed(() => paymentMethods.find(m => m.value === previewOrder.value?.paymentMethod)?.label)

const contextItems = ref<ContextMenuItem[][]>([])
function onContextmenu(_e: Event, row: TableRow<Order>) {
  contextItems.value = rowActions(row.original) as ContextMenuItem[][]
}

// Keyboard: shortcuts act on the row under the pointer.
function onHover(_e: Event, row: TableRow<Order> | null) {
  hovered.value = row?.original
}

const searchInput = useTemplateRef('searchInput')

singleKeys.define({
  'c': () => navigateTo('/examples/orders/new'),
  'e': () => hovered.value && navigateTo(`/examples/orders/${hovered.value.id}/edit`),
  'x': () => hovered.value && (rowSelection.value = { ...rowSelection.value, [hovered.value.id]: !rowSelection.value[hovered.value.id] }),
  '/': () => searchInput.value?.inputRef?.focus()
})

// The same action in the ⌘K menu, for when single-key shortcuts are off.
// Wait for the menu to close, since it puts focus back where it was.
definePageCommands('Orders', () => [{
  label: 'Search orders',
  icon: 'i-lucide-search',
  kbds: singleKeys.kbds(['/']),
  onSelect: () => setTimeout(() => searchInput.value?.inputRef?.focus(), 250)
}])
defineShortcuts({
  escape: () => selectedIds.value.length && !previewOpen.value && clearSelection(),
  meta_backspace: () => {
    if (selectedIds.value.length) deleteSelected()
    else if (hovered.value) deleteOrder(hovered.value)
  }
})
</script>

<template>
  <!-- While rows are selected, leave room below the list for the bulk bar (pb-20), and keep
       rows that get keyboard focus scrolled clear of it (scroll-pb-20, WCAG 2.4.11). -->
  <UDashboardPanel
    id="orders"
    role="main"
    :ui="{ body: selectedIds.length ? 'pt-0 sm:pt-0 pb-20 sm:pb-20 scroll-pb-20' : 'pt-0 sm:pt-0' }"
  >
    <template #header>
      <UDashboardNavbar
        title="Orders"
        :ui="{ root: 'border-b-0' }"
      >
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #trailing>
          <UTabs
            v-model="view"
            :items="viewTabs"
            :content="false"
            variant="link"
            color="neutral"
            class="ms-2 hidden md:flex"
            :ui="{ list: 'border-b-0' }"
          >
            <template #trailing="{ item }">
              <span
                v-if="item.count !== undefined"
                class="text-dimmed tabular-nums"
              >{{ item.count }}</span>
            </template>
          </UTabs>
          <!-- Small screens: the sub-lists collapse into a dropdown -->
          <USelect
            v-model="view"
            :items="viewTabs"
            variant="ghost"
            aria-label="Sub-list"
            class="md:hidden"
          >
            <template #item-trailing="{ item }">
              <span
                v-if="item.count !== undefined"
                class="text-dimmed tabular-nums"
              >{{ item.count }}</span>
            </template>
          </USelect>
        </template>
        <template #right>
          <UTooltip
            text="Create order"
            :kbds="singleKeys.kbds(['C'])"
          >
            <!-- Small screens: icon only -->
            <UButton
              to="/examples/orders/new"
              icon="i-lucide-plus"
              aria-label="Create order"
            >
              <span class="hidden md:inline">Create order</span>
            </UButton>
          </UTooltip>
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <UInput
            ref="searchInput"
            v-model="search"
            icon="i-lucide-search"
            placeholder="Search by order, customer, or email"
            aria-label="Search orders"
            :loading="search !== debouncedSearch"
            class="w-full sm:w-80"
            @keydown.esc="($event.target as HTMLInputElement).blur()"
          >
            <template
              v-if="!search && singleKeys.enabled.value"
              #trailing
            >
              <UKbd value="/" />
            </template>
          </UInput>

          <UDrawer
            v-model:open="filtersOpen"
            title="Filters"
          >
            <UButton
              id="orders-filters-button"
              icon="i-lucide-sliders-horizontal"
              label="Filters"
              color="neutral"
              variant="outline"
              class="md:hidden shrink-0"
            >
              <template
                v-if="activeFilterCount"
                #trailing
              >
                <UBadge
                  :label="activeFilterCount"
                  color="neutral"
                  variant="subtle"
                  size="sm"
                />
              </template>
            </UButton>

            <template #body>
              <div class="space-y-4">
                <UFormField
                  v-if="viewStatuses.length > 1"
                  label="Order status"
                >
                  <USelect
                    v-model="status"
                    :items="statusItems"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Payment">
                  <USelect
                    v-model="payment"
                    :items="paymentItems"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Date">
                  <div class="flex flex-wrap gap-1 mb-2">
                    <UButton
                      v-for="preset in datePresets"
                      :key="preset.label"
                      :label="preset.label"
                      :active="isPresetActive(preset)"
                      color="neutral"
                      variant="ghost"
                      active-variant="soft"
                      size="sm"
                      @click="dateRange = preset.range()"
                    />
                  </div>
                  <UCalendar
                    v-model="dateRange"
                    range
                    :max-value="now"
                  />
                </UFormField>
              </div>
            </template>

            <template #footer>
              <div class="grid grid-cols-2 gap-2">
                <UButton
                  label="Clear filters"
                  color="neutral"
                  variant="outline"
                  block
                  :disabled="!activeFilterCount"
                  @click="clearDrawerFilters"
                />
                <UButton
                  label="Done"
                  block
                  @click="filtersOpen = false"
                />
              </div>
            </template>
          </UDrawer>

          <!-- md and up: filters inline in the toolbar -->
          <div class="hidden md:contents">
            <USelect
              v-if="viewStatuses.length > 1"
              v-model="status"
              :items="statusItems"
              :icon="status === 'all' ? 'i-lucide-list-filter' : orderStatusMeta[status].icon"
              aria-label="Filter by order status"
              class="w-48"
            />
            <USelect
              v-model="payment"
              :items="paymentItems"
              icon="i-lucide-credit-card"
              aria-label="Filter by payment status"
              class="w-40"
            />
            <UPopover :content="{ align: 'start' }">
              <UButton
                :label="dateLabel"
                icon="i-lucide-calendar"
                trailing-icon="i-lucide-chevron-down"
                color="neutral"
                variant="outline"
                aria-label="Filter by date"
              />
              <template #content>
                <div class="flex divide-x divide-default">
                  <div class="hidden sm:flex flex-col p-2">
                    <UButton
                      v-for="preset in datePresets"
                      :key="preset.label"
                      :label="preset.label"
                      :active="isPresetActive(preset)"
                      color="neutral"
                      variant="ghost"
                      active-variant="soft"
                      @click="dateRange = preset.range()"
                    />
                  </div>
                  <UCalendar
                    v-model="dateRange"
                    range
                    :number-of-months="2"
                    :max-value="now"
                    :default-placeholder="now.subtract({ months: 1 })"
                    class="p-2"
                  />
                </div>
              </template>
            </UPopover>
            <UButton
              v-if="hasFilters"
              label="Clear"
              color="neutral"
              variant="ghost"
              @click="clearFilters"
            />
          </div>
        </template>
      </UDashboardToolbar>

      <UDashboardToolbar
        v-if="activeFilterCount"
        class="md:hidden py-2"
      >
        <div
          ref="activeFiltersBar"
          class="flex flex-wrap gap-1.5"
        >
          <UButton
            v-for="(filter, index) in activeFilters"
            :key="filter.label"
            :label="filter.label"
            :icon="filter.icon"
            trailing-icon="i-lucide-x"
            :aria-label="`Remove filter: ${filter.label}`"
            color="neutral"
            variant="subtle"
            size="sm"
            class="shrink-0"
            @click="removeFilter(index)"
          />
        </div>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UContextMenu :items="contextItems">
        <UTable
          v-model:row-selection="rowSelection"
          v-model:sorting="sorting"
          :sorting-options="{ manualSorting: true }"
          :data="loading ? [] : rows"
          :columns="columns"
          :get-row-id="(order: Order) => order.id"
          :loading="loading"
          class="shrink-0"
          @hover="onHover"
          @contextmenu="onContextmenu"
        >
          <template #select-header="{ table }">
            <UCheckbox
              :model-value="table.getIsSomePageRowsSelected() ? 'indeterminate' : table.getIsAllPageRowsSelected()"
              aria-label="Select all orders on this page"
              @update:model-value="value => table.toggleAllPageRowsSelected(!!value)"
            />
          </template>

          <template #select-cell="{ row }">
            <UCheckbox
              :model-value="row.getIsSelected()"
              :aria-label="`Select ${row.original.id}`"
              @update:model-value="value => toggleRow(row, !!value)"
            />
          </template>

          <template #id-cell="{ row }">
            <ULink
              :to="`/examples/orders/${row.original.id}`"
              raw
              class="font-medium text-primary hover:underline"
            >
              {{ row.original.id }}
            </ULink>
          </template>

          <template #customer-cell="{ row }">
            <div class="flex items-baseline gap-2 min-w-0">
              <span class="font-medium text-highlighted shrink-0">{{ row.original.customer }}</span>
              <!-- Long values: single-line ellipsis. The tooltip is a convenience for mouse users;
                   the full email is also in the preview and on the order page. -->
              <UTooltip
                :text="row.original.email"
                :content="{ side: 'bottom', align: 'start' }"
              >
                <span class="text-xs text-muted truncate">{{ row.original.email }}</span>
              </UTooltip>
            </div>
          </template>

          <template #status-cell="{ row }">
            <UBadge
              :label="row.original.status"
              :icon="orderStatusMeta[row.original.status].icon"
              :color="orderStatusMeta[row.original.status].color"
              variant="outline"
            />
          </template>

          <!-- Payment is quieter than order status: a colored dot and plain text, no badge. The neutral chip is near-black, so Refunded gets a gray dot. -->
          <template #paymentStatus-cell="{ row }">
            <span class="inline-flex items-center gap-2">
              <UChip
                standalone
                inset
                :color="paymentStatusColors[row.original.paymentStatus]"
                :ui="row.original.paymentStatus === 'Refunded' ? { base: 'bg-(--ui-text-dimmed)' } : undefined"
              />
              {{ row.original.paymentStatus }}
            </span>
          </template>

          <template #actions-cell="{ row }">
            <UDropdownMenu
              :items="rowActions(row.original)"
              :content="{ align: 'end' }"
            >
              <UButton
                icon="i-lucide-ellipsis"
                color="neutral"
                variant="ghost"
                :aria-label="`Actions for ${row.original.id}`"
              />
            </UDropdownMenu>
          </template>

          <!-- Without a loading slot, UTable falls back to the empty state while loading. -->
          <template #loading>
            <div class="space-y-3">
              <USkeleton
                v-for="i in 6"
                :key="i"
                class="h-6 w-full"
              />
            </div>
          </template>

          <!-- Empty states: icon, short message, and a clear next step with its shortcut -->
          <template #empty>
            <UEmpty
              v-if="hasFilters"
              icon="i-lucide-search-x"
              title="No orders match your filters"
              description="Try a different search term or filter."
              :actions="[{ label: 'Clear filters', color: 'neutral', variant: 'outline', onClick: clearFilters }]"
            />
            <UEmpty
              v-else
              icon="i-lucide-shopping-cart"
              :title="currentView.emptyTitle"
              :description="currentView.emptyDescription"
            >
              <template #actions>
                <UButton
                  to="/examples/orders/new"
                  icon="i-lucide-plus"
                  label="Create order"
                  color="neutral"
                  variant="outline"
                />
                <span
                  v-if="singleKeys.enabled.value"
                  class="text-xs text-dimmed"
                >or press <UKbd value="C" /></span>
              </template>
            </UEmpty>
          </template>
        </UTable>
      </UContextMenu>

      <p
        role="status"
        class="sr-only"
      >
        {{ resultStatus }}
      </p>
      <div
        v-if="!loading && filtered.length"
        class="flex flex-wrap items-center justify-between gap-4"
      >
        <p
          aria-hidden="true"
          class="text-sm text-muted"
        >
          Showing {{ rangeStart }}–{{ rangeEnd }} of {{ pluralize(filtered.length, 'order', 'orders') }}
        </p>
        <UPagination
          v-if="filtered.length > pageSize"
          v-model:page="page"
          :total="filtered.length"
          :items-per-page="pageSize"
          variant="ghost"
          active-color="neutral"
          active-variant="soft"
          :ui="{ first: 'disabled:text-dimmed', prev: 'disabled:text-dimmed', next: 'disabled:text-dimmed', last: 'disabled:text-dimmed' }"
        />
      </div>

      <!-- Bulk actions: floats over the bottom of the panel so the table never moves when it appears -->
      <div
        v-if="selectedIds.length"
        class="absolute inset-x-0 bottom-4 z-10 flex justify-center px-4 pointer-events-none"
      >
        <div
          role="toolbar"
          aria-label="Bulk actions"
          class="pointer-events-auto flex items-center gap-1 rounded-md border border-default bg-default p-1 shadow-lg"
        >
          <span class="ps-2 text-sm text-highlighted tabular-nums whitespace-nowrap">{{ selectedIds.length }} selected</span>
          <UButton
            v-if="selectedIds.length < filtered.length"
            :label="`Select all ${filtered.length}`"
            color="neutral"
            variant="link"
            class="hidden sm:inline-flex"
            @click="selectAllMatching"
          />
          <UTooltip
            text="Clear selection"
            :kbds="['escape']"
          >
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              aria-label="Clear selection"
              @click="clearSelection"
            />
          </UTooltip>

          <USeparator
            orientation="vertical"
            class="h-5 mx-1"
          />

          <UDropdownMenu
            :items="bulkStatusItems"
            :content="{ side: 'top' }"
          >
            <UButton
              icon="i-lucide-circle-dot"
              color="neutral"
              variant="ghost"
              aria-label="Change status"
            >
              <span class="hidden sm:inline">Status</span>
            </UButton>
          </UDropdownMenu>
          <UDropdownMenu
            :items="bulkPaymentItems"
            :content="{ side: 'top' }"
          >
            <UButton
              icon="i-lucide-credit-card"
              color="neutral"
              variant="ghost"
              aria-label="Change payment status"
            >
              <span class="hidden sm:inline">Payment</span>
            </UButton>
          </UDropdownMenu>
          <UButton
            icon="i-lucide-download"
            color="neutral"
            variant="ghost"
            aria-label="Export CSV"
            @click="exportSelected"
          >
            <span class="hidden sm:inline">Export</span>
          </UButton>
          <UTooltip
            text="Delete"
            :kbds="['meta', 'backspace']"
          >
            <UButton
              icon="i-lucide-trash-2"
              color="error"
              variant="ghost"
              aria-label="Delete selected orders"
              @click="deleteSelected"
            >
              <span class="hidden sm:inline">Delete</span>
            </UButton>
          </UTooltip>
        </div>
      </div>

      <USlideover
        v-model:open="previewOpen"
        :title="previewOrder?.id"
        :description="previewOrder ? `Placed on ${formatDate(previewOrder.date)}` : undefined"
      >
        <template #body>
          <dl
            v-if="previewOrder"
            class="grid grid-cols-3 gap-x-4 gap-y-4 text-sm"
          >
            <dt class="text-muted">
              Customer
            </dt>
            <dd class="col-span-2">
              <p class="font-medium text-highlighted">
                {{ previewOrder.customer }}
              </p>
              <p class="text-muted break-all">
                {{ previewOrder.email }}
              </p>
            </dd>

            <dt class="text-muted">
              Status
            </dt>
            <dd class="col-span-2">
              <UBadge
                :label="previewOrder.status"
                :icon="orderStatusMeta[previewOrder.status].icon"
                :color="orderStatusMeta[previewOrder.status].color"
                variant="outline"
              />
            </dd>

            <dt class="text-muted">
              Payment
            </dt>
            <dd class="col-span-2 inline-flex items-center gap-2">
              <UChip
                standalone
                inset
                :color="paymentStatusColors[previewOrder.paymentStatus]"
                :ui="previewOrder.paymentStatus === 'Refunded' ? { base: 'bg-(--ui-text-dimmed)' } : undefined"
              />
              {{ previewOrder.paymentStatus }} · {{ previewPaymentMethod }}
            </dd>

            <dt class="text-muted">
              Total
            </dt>
            <dd class="col-span-2 tabular-nums text-highlighted">
              {{ formatCurrency(previewOrder.total) }}
            </dd>

            <dt class="text-muted">
              Notes
            </dt>
            <dd class="col-span-2 whitespace-pre-line">
              {{ previewOrder.notes || 'None' }}
            </dd>
          </dl>
        </template>

        <template #footer>
          <div class="flex gap-2">
            <UButton
              v-if="previewOrder"
              :to="`/examples/orders/${previewOrder.id}/edit`"
              icon="i-lucide-pencil"
              label="Edit order"
            />
            <UButton
              label="Close"
              color="neutral"
              variant="ghost"
              @click="previewOpen = false"
            />
          </div>
        </template>
      </USlideover>
    </template>
  </UDashboardPanel>
</template>
