<script setup lang="ts">
import type { BadgeProps, DropdownMenuItem, TableColumn } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'
import { orderStatuses, type Order, type OrderStatus } from '~/composables/useExampleOrders'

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
const statusItems = [{ label: 'All statuses', value: 'all' }, ...orderStatuses.map(s => ({ label: s, value: s }))]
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

const statusColors: Record<OrderStatus, BadgeProps['color']> = {
  Pending: 'warning',
  Paid: 'success',
  Shipped: 'info',
  Cancelled: 'neutral'
}

const columns: TableColumn<Order>[] = [
  { accessorKey: 'id', header: 'Order' },
  { accessorKey: 'customer', header: 'Customer', meta: { class: { td: 'max-w-64' } } },
  { accessorKey: 'date', header: 'Date', cell: ({ row }) => formatDate(row.original.date) },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'total',
    header: 'Total',
    cell: ({ row }) => formatCurrency(row.original.total),
    meta: { class: { th: 'text-right', td: 'text-right tabular-nums' } }
  },
  { id: 'actions', meta: { class: { td: 'w-px' } } }
]

function rowActions(order: Order): DropdownMenuItem[][] {
  return [
    [{ label: 'Edit', icon: 'i-lucide-pencil', to: `/examples/orders/${order.id}` }],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => openDelete(order) }]
  ]
}

// Delete confirmation, per the Destructive Actions guideline.
const deleteTarget = ref<Order>()
const deleteOpen = ref(false)
const deleting = ref(false)

function openDelete(order: Order) {
  deleteTarget.value = order
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  const { id } = deleteTarget.value
  remove(id)
  deleting.value = false
  deleteOpen.value = false
  toast.add({ title: 'Order deleted', description: `${id} has been deleted.`, color: 'success', icon: 'i-lucide-check-circle' })
}
</script>

<template>
  <UDashboardPanel id="orders">
    <template #header>
      <UDashboardNavbar title="Orders">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #trailing>
          <UBadge
            v-if="!loading"
            :label="orders.length"
            variant="subtle"
            color="neutral"
          />
        </template>
        <template #right>
          <UButton
            to="/examples/orders/new"
            icon="i-lucide-plus"
            label="Create order"
          />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Search by order, customer, or email"
            aria-label="Search orders"
            :loading="search !== debouncedSearch"
            class="w-full sm:w-80"
          />
        </template>
        <template #right>
          <USelect
            v-model="status"
            :items="statusItems"
            aria-label="Filter by status"
            class="w-40"
          />
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UTable
        :data="rows"
        :columns="columns"
        :loading="loading"
        class="shrink-0"
      >
        <template #id-cell="{ row }">
          <ULink
            :to="`/examples/orders/${row.original.id}`"
            class="font-medium text-highlighted"
          >
            {{ row.original.id }}
          </ULink>
        </template>

        <template #customer-cell="{ row }">
          <p class="font-medium text-highlighted truncate">
            {{ row.original.customer }}
          </p>
          <!-- Long values: single-line ellipsis with a tooltip for the full text -->
          <UTooltip
            :text="row.original.email"
            :content="{ side: 'bottom', align: 'start' }"
          >
            <p class="text-muted truncate">
              {{ row.original.email }}
            </p>
          </UTooltip>
        </template>

        <template #status-cell="{ row }">
          <UBadge
            :label="row.original.status"
            :color="statusColors[row.original.status]"
            variant="subtle"
          />
        </template>

        <template #actions-cell="{ row }">
          <UDropdownMenu
            :items="rowActions(row.original)"
            :content="{ align: 'end' }"
          >
            <UButton
              icon="i-lucide-ellipsis-vertical"
              color="neutral"
              variant="ghost"
              :aria-label="`Actions for ${row.original.id}`"
            />
          </UDropdownMenu>
        </template>

        <template #loading>
          <div class="space-y-3 py-2">
            <USkeleton
              v-for="i in 5"
              :key="i"
              class="h-8 w-full"
            />
          </div>
        </template>

        <!-- Empty states: icon, short message, and a clear next step -->
        <template #empty>
          <div
            v-if="hasFilters"
            class="py-12 text-center"
          >
            <UIcon
              name="i-lucide-search-x"
              class="size-8 mx-auto text-muted mb-2"
            />
            <p class="text-sm font-semibold text-highlighted">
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
              class="size-8 mx-auto text-muted mb-2"
            />
            <p class="text-sm font-semibold text-highlighted">
              No orders yet
            </p>
            <p class="text-sm text-muted mb-4">
              Orders you create will show up here.
            </p>
            <UButton
              to="/examples/orders/new"
              icon="i-lucide-plus"
              label="Create order"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </div>
        </template>
      </UTable>

      <div
        v-if="!loading && filtered.length"
        class="flex flex-wrap items-center justify-between gap-4 border-t border-default pt-4 mt-auto"
      >
        <p class="text-sm text-muted">
          Showing {{ rangeStart }}–{{ rangeEnd }} of {{ pluralize(filtered.length, 'order', 'orders') }}
        </p>
        <UPagination
          v-if="filtered.length > pageSize"
          v-model:page="page"
          :total="filtered.length"
          :items-per-page="pageSize"
        />
      </div>

      <UModal
        v-model:open="deleteOpen"
        :title="`Delete ${deleteTarget?.id}?`"
        description="This order will be permanently deleted. This cannot be undone."
        :dismissible="!deleting"
        :close="!deleting"
      >
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              :disabled="deleting"
              @click="deleteOpen = false"
            />
            <UButton
              :label="deleting ? 'Deleting...' : 'Delete order'"
              color="error"
              :loading="deleting"
              @click="confirmDelete"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
