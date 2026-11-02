<script setup lang="ts">
import type { ContextMenuItem, DropdownMenuItem, TableColumn, TableRow, TabsItem } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'
import { getLocalTimeZone, today, type CalendarDate } from '@internationalized/date'
import { orderStatuses, orderStatusMeta, paymentMethods, paymentStatuses, paymentStatusColors, type Order, type OrderStatus, type PaymentStatus } from '~/composables/useExampleOrders'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Orders example' })

const { orders, remove } = useExampleOrders()
const toast = useToast()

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

// Filters. Search is debounced by 300ms as if each change queried the server.
const search = ref('')
const debouncedSearch = refDebounced(search, 300)

// The status filter only offers statuses in the current sub-list, and hides when there is just one.
const status = ref<OrderStatus | 'all'>('all')
const viewStatuses = computed<readonly OrderStatus[]>(() => currentView.value.statuses)
const statusItems = computed(() => [
  { label: 'All order statuses', value: 'all', icon: 'i-lucide-list-filter' },
  ...viewStatuses.value.map(s => ({ label: s, value: s, icon: orderStatusMeta[s].icon }))
])
watch(view, () => (status.value = 'all'))

const payment = ref<PaymentStatus | 'all'>('all')
const paymentItems = [
  { label: 'All payments', value: 'all' },
  ...paymentStatuses.map(s => ({ label: s, value: s }))
]

// Date range filter. An empty range means all dates.
interface DateRange { start: CalendarDate | undefined, end: CalendarDate | undefined }
const dateRange = shallowRef<DateRange>({ start: undefined, end: undefined })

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
const filtersOpen = ref(false)
const activeFilterCount = computed(() => [status.value !== 'all', payment.value !== 'all', !!dateRange.value.start].filter(Boolean).length)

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

// Traditional pagination, per the Pagination guideline for data tables.
const pageSize = 10
const page = ref(1)
watch([view, debouncedSearch, status, payment, dateRange], () => (page.value = 1))
const rows = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const rangeStart = computed(() => filtered.value.length ? (page.value - 1) * pageSize + 1 : 0)
const rangeEnd = computed(() => Math.min(page.value * pageSize, filtered.value.length))

// Fixed widths on the narrow columns keep the layout steady while filtering; Customer takes the rest.
const columns: TableColumn<Order>[] = [
  { accessorKey: 'id', header: 'Order', meta: { class: { th: 'w-32' } } },
  { accessorKey: 'customer', header: 'Customer', meta: { class: { td: 'max-w-80' } } },
  { accessorKey: 'status', header: 'Status', meta: { class: { th: 'w-36' } } },
  { accessorKey: 'paymentStatus', header: 'Payment', meta: { class: { th: 'w-32' } } },
  { accessorKey: 'date', header: 'Date', cell: ({ row }) => formatDate(row.original.date), meta: { class: { th: 'w-36' } } },
  {
    accessorKey: 'total',
    header: 'Total',
    cell: ({ row }) => formatCurrency(row.original.total),
    meta: { class: { th: 'w-32 text-right', td: 'text-right tabular-nums' } }
  },
  { id: 'actions', meta: { class: { th: 'w-16' } } }
]

const hovered = ref<Order>()

// Delete applies immediately and offers Undo, per the Destructive Actions guideline.
function deleteOrder(order: Order) {
  if (hovered.value?.id === order.id) hovered.value = undefined
  const undo = remove(order.id)
  toast.add({
    title: `${order.id} deleted`,
    icon: 'i-lucide-trash-2',
    actions: [{ label: 'Undo', onClick: undo }]
  })
}

// The ⋯ menu and the right-click menu share the same actions, order, and shortcuts.
function rowActions(order: Order): DropdownMenuItem[][] {
  return [
    [
      { label: 'Preview', icon: 'i-lucide-eye', onSelect: () => openPreview(order) },
      { label: 'Edit', icon: 'i-lucide-pencil', kbds: ['E'], to: `/examples/orders/${order.id}` }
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

defineShortcuts({
  'c': () => navigateTo('/examples/orders/new'),
  '/': () => searchInput.value?.inputRef?.focus(),
  'e': () => hovered.value && navigateTo(`/examples/orders/${hovered.value.id}`),
  'meta_backspace': () => hovered.value && deleteOrder(hovered.value)
})
</script>

<template>
  <UDashboardPanel
    id="orders"
    :ui="{ body: 'pt-0 sm:pt-0' }"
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
            :kbds="['C']"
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
              v-if="!search"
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
    </template>

    <template #body>
      <UContextMenu :items="contextItems">
        <UTable
          :data="loading ? [] : rows"
          :columns="columns"
          :loading="loading"
          class="shrink-0"
          @hover="onHover"
          @contextmenu="onContextmenu"
        >
          <template #id-cell="{ row }">
            <ULink :to="`/examples/orders/${row.original.id}`">
              {{ row.original.id }}
            </ULink>
          </template>

          <template #customer-cell="{ row }">
            <div class="flex items-baseline gap-2 min-w-0">
              <span class="font-medium text-highlighted shrink-0">{{ row.original.customer }}</span>
              <!-- Long values: single-line ellipsis with a tooltip for the full text -->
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
                <span class="text-xs text-dimmed">or press <UKbd value="C" /></span>
              </template>
            </UEmpty>
          </template>
        </UTable>
      </UContextMenu>

      <div
        v-if="!loading && filtered.length"
        class="flex flex-wrap items-center justify-between gap-4"
      >
        <p class="text-sm text-muted">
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
              :to="`/examples/orders/${previewOrder.id}`"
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
