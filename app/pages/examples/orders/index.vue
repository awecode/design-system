<script setup lang="ts">
import type { ContextMenuItem, DropdownMenuItem, TableColumn, TableRow } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'
import { orderStatuses, orderStatusMeta, type Order, type OrderStatus } from '~/composables/useExampleOrders'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Orders example' })

const { orders, remove } = useExampleOrders()
const toast = useToast()

// Simulated initial fetch: show the table loading state, never an empty state, while pending.
const loading = ref(true)
onMounted(() => setTimeout(() => (loading.value = false), 800))

// Filters. Search is debounced by 300ms as if each change queried the server.
const search = ref('')
const debouncedSearch = refDebounced(search, 300)
const status = ref<OrderStatus | 'all'>('all')
const statusItems = [
  { label: 'All statuses', value: 'all', icon: 'i-lucide-list-filter' },
  ...orderStatuses.map(s => ({ label: s, value: s, icon: orderStatusMeta[s].icon }))
]
const hasFilters = computed(() => !!debouncedSearch.value || status.value !== 'all')

function clearFilters() {
  search.value = ''
  status.value = 'all'
}

const filtered = computed(() => {
  const q = debouncedSearch.value.trim().toLowerCase()
  return orders.value.filter(o =>
    (status.value === 'all' || o.status === status.value)
    && (!q || [o.id, o.customer, o.email].some(v => v.toLowerCase().includes(q)))
  )
})

// Traditional pagination, per the Pagination guideline for data tables.
const pageSize = 10
const page = ref(1)
watch([debouncedSearch, status], () => (page.value = 1))
const rows = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const rangeStart = computed(() => filtered.value.length ? (page.value - 1) * pageSize + 1 : 0)
const rangeEnd = computed(() => Math.min(page.value * pageSize, filtered.value.length))

const columns: TableColumn<Order>[] = [
  { accessorKey: 'id', header: 'Order', meta: { class: { td: 'w-28' } } },
  { accessorKey: 'customer', header: 'Customer', meta: { class: { td: 'max-w-80' } } },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'date', header: 'Date', cell: ({ row }) => formatDate(row.original.date) },
  {
    accessorKey: 'total',
    header: 'Total',
    cell: ({ row }) => formatCurrency(row.original.total),
    meta: { class: { th: 'text-right', td: 'text-right tabular-nums text-highlighted' } }
  },
  { id: 'actions', meta: { class: { td: 'w-px' } } }
]

const hovered = ref<Order>()

// Delete applies immediately and offers Undo, per the Destructive Actions guideline.
function deleteOrder(order: Order) {
  if (hovered.value?.id === order.id) hovered.value = undefined
  const undo = remove(order.id)
  toast.add({
    title: `${order.id} deleted`,
    icon: 'i-lucide-trash-2',
    actions: [{ label: 'Undo', color: 'neutral', variant: 'outline', onClick: undo }]
  })
}

// The ⋯ menu and the right-click menu share the same actions, order, and shortcuts.
function rowActions(order: Order): DropdownMenuItem[][] {
  return [
    [{ label: 'Edit', icon: 'i-lucide-pencil', kbds: ['E'], to: `/examples/orders/${order.id}` }],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', kbds: ['meta', 'backspace'], onSelect: () => deleteOrder(order) }]
  ]
}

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
  <UDashboardPanel id="orders">
    <template #header>
      <UDashboardNavbar title="Orders">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #trailing>
          <span
            v-if="!loading"
            class="text-sm text-muted tabular-nums"
          >{{ orders.length }}</span>
        </template>
        <template #right>
          <UTooltip
            text="Create order"
            :kbds="['C']"
          >
            <UButton
              to="/examples/orders/new"
              icon="i-lucide-plus"
              label="Create order"
            />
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
        </template>
        <template #right>
          <USelect
            v-model="status"
            :items="statusItems"
            :icon="status === 'all' ? 'i-lucide-list-filter' : orderStatusMeta[status].icon"
            aria-label="Filter by status"
            class="w-40"
          />
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UContextMenu :items="contextItems">
        <UTable
          :data="rows"
          :columns="columns"
          :loading="loading"
          :ui="{ th: 'py-2 text-xs font-medium text-muted', td: 'py-2 text-muted' }"
          class="shrink-0"
          @hover="onHover"
          @contextmenu="onContextmenu"
        >
          <template #id-cell="{ row }">
            <ULink
              :to="`/examples/orders/${row.original.id}`"
              class="text-muted hover:text-highlighted tabular-nums"
            >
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
            <span class="inline-flex items-center gap-1.5 text-default">
              <UIcon
                :name="orderStatusMeta[row.original.status].icon"
                class="size-4 shrink-0"
                :class="orderStatusMeta[row.original.status].class"
              />
              {{ row.original.status }}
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
                size="sm"
                :aria-label="`Actions for ${row.original.id}`"
              />
            </UDropdownMenu>
          </template>

          <template #loading>
            <div class="space-y-2 py-2">
              <USkeleton
                v-for="i in 6"
                :key="i"
                class="h-7 w-full"
              />
            </div>
          </template>

          <!-- Empty states: icon, short message, and a clear next step with its shortcut -->
          <template #empty>
            <div
              v-if="hasFilters"
              class="py-12 text-center"
            >
              <UIcon
                name="i-lucide-search-x"
                class="size-8 mx-auto text-dimmed mb-2"
              />
              <p class="text-sm font-medium text-highlighted">
                No orders match your filters
              </p>
              <p class="text-sm text-muted mb-4">
                Try a different search term or status.
              </p>
              <UButton
                label="Clear filters"
                color="neutral"
                variant="outline"
                size="sm"
                @click="clearFilters"
              />
            </div>
            <div
              v-else
              class="py-12 text-center"
            >
              <UIcon
                name="i-lucide-shopping-cart"
                class="size-8 mx-auto text-dimmed mb-2"
              />
              <p class="text-sm font-medium text-highlighted">
                No orders yet
              </p>
              <p class="text-sm text-muted mb-4">
                Orders you create will show up here.
              </p>
              <div class="flex items-center justify-center gap-2">
                <UButton
                  to="/examples/orders/new"
                  icon="i-lucide-plus"
                  label="Create order"
                  color="neutral"
                  variant="outline"
                  size="sm"
                />
                <span class="text-xs text-dimmed">or press <UKbd
                  value="C"
                  size="sm"
                /></span>
              </div>
            </div>
          </template>
        </UTable>
      </UContextMenu>

      <div
        v-if="!loading && filtered.length"
        class="flex flex-wrap items-center justify-between gap-4 border-t border-default pt-3 mt-auto"
      >
        <p class="text-xs text-muted">
          Showing {{ rangeStart }}–{{ rangeEnd }} of {{ pluralize(filtered.length, 'order', 'orders') }}
        </p>
        <UPagination
          v-if="filtered.length > pageSize"
          v-model:page="page"
          :total="filtered.length"
          :items-per-page="pageSize"
          size="sm"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
