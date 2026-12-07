<script setup lang="ts">
import type { DropdownMenuItem, TableColumn, TabsItem } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'
import { invoiceAmounts, invoiceStateColors, type Invoice, type InvoicePaymentState } from '~/composables/useExampleInvoices'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Invoices example' })

const { invoices } = useExampleInvoices()

// Each row carries its computed amounts so the table can show and sort by them.
type Row = Invoice & ReturnType<typeof invoiceAmounts>
const allRows = computed<Row[]>(() => invoices.value.map(i => ({ ...i, ...invoiceAmounts(i) })))

// Sub-lists, kept in the URL (?view=) like the orders list. "Unpaid" includes partly paid invoices.
const views = [
  { value: 'all', label: 'All', states: ['Draft', 'Unpaid', 'Partially paid', 'Paid', 'Void'], emptyTitle: 'No invoices yet', emptyDescription: 'Invoices you issue will show up here.' },
  { value: 'unpaid', label: 'Unpaid', states: ['Unpaid', 'Partially paid'], emptyTitle: 'Nothing to collect', emptyDescription: 'Issued invoices with an amount due will show up here.' },
  { value: 'paid', label: 'Paid', states: ['Paid'], emptyTitle: 'No paid invoices yet', emptyDescription: 'Fully paid invoices will show up here.' },
  { value: 'drafts', label: 'Drafts', states: ['Draft'], emptyTitle: 'No drafts', emptyDescription: 'Invoices saved as drafts will show up here.' },
  { value: 'void', label: 'Void', states: ['Void'], emptyTitle: 'No void invoices', emptyDescription: 'Voided invoices stay on record here.' }
] as const satisfies readonly { value: string, label: string, states: readonly InvoicePaymentState[], emptyTitle: string, emptyDescription: string }[]
type ViewValue = typeof views[number]['value']

const route = useRoute()
const router = useRouter()
const view = computed<ViewValue>({
  get: () => views.find(v => v.value === route.query.view)?.value ?? 'all',
  set: value => router.push({ query: { ...route.query, view: value === 'all' ? undefined : value } })
})
const currentView = computed(() => views.find(v => v.value === view.value)!)
const inView = (row: Row, v: typeof views[number]) => (v.states as readonly InvoicePaymentState[]).includes(row.state)

const viewTabs = computed<TabsItem[]>(() => views.map(v => ({
  label: v.label,
  value: v.value,
  count: allRows.value.filter(r => inView(r, v)).length
})))

// Search and sort start from the URL, so Back from an invoice brings them back.
// The sort is the column id, with a leading "-" for descending.
const { param, sync } = useListQuery()

// Search is debounced by 300ms as if each change queried the server.
const search = ref(param('q') ?? '')
const debouncedSearch = refDebounced(search, 300)

const filtered = computed(() => {
  const q = debouncedSearch.value.trim().toLowerCase()
  return allRows.value.filter(r =>
    inView(r, currentView.value)
    && (!q || [r.id, r.partyName].some(v => v.toLowerCase().includes(q)))
  )
})

// Announced to screen readers when the search or view changes (WCAG 4.1.3).
const resultStatus = computed(() => {
  if (filtered.value.length) return pluralize(filtered.value.length, 'invoice', 'invoices')
  return debouncedSearch.value ? 'No invoices match your search' : currentView.value.emptyTitle
})

// Newest first by default. Date, Total and Due headers toggle sorting.
const sortParam = param('sort')?.match(/^(-?)(date|total|due)$/)
const sorting = ref<{ id: string, desc: boolean }[]>([sortParam ? { id: sortParam[2]!, desc: !!sortParam[1] } : { id: 'date', desc: true }])

sync(() => {
  const sort = sorting.value[0]
  const value = sort && `${sort.desc ? '-' : ''}${sort.id}`
  return { q: debouncedSearch.value || undefined, sort: value === '-date' ? undefined : value }
})

const UButton = resolveComponent('UButton')
function sortableHeader(label: string, align: 'left' | 'right' = 'left'): TableColumn<Row>['header'] {
  return ({ column }) => {
    const sorted = column.getIsSorted()
    return h(UButton, {
      label,
      'color': 'neutral',
      'variant': 'ghost',
      'trailingIcon': sorted === 'asc' ? 'i-lucide-arrow-up' : sorted === 'desc' ? 'i-lucide-arrow-down' : 'i-lucide-arrow-up-down',
      'class': align === 'right' ? '-me-2.5' : '-ms-2.5',
      'aria-label': `Sort by ${label.toLowerCase()}`,
      'onClick': () => column.toggleSorting(sorted === 'asc')
    })
  }
}

const npr = (value: number) => formatCurrency(value, 'NPR')

const columns: TableColumn<Row>[] = [
  { accessorKey: 'id', header: 'Invoice', meta: { class: { th: 'w-32' } } },
  { accessorKey: 'partyName', header: 'Party' },
  { accessorKey: 'date', header: sortableHeader('Date'), cell: ({ row }) => formatDate(row.original.date), meta: { class: { th: 'w-36' } } },
  { accessorKey: 'state', header: 'Status', meta: { class: { th: 'w-36' } } },
  {
    accessorKey: 'total',
    header: sortableHeader('Total', 'right'),
    cell: ({ row }) => npr(row.original.total),
    meta: { class: { th: 'w-40 text-right', td: 'text-right tabular-nums' } }
  },
  {
    accessorKey: 'due',
    header: sortableHeader('Due', 'right'),
    // Due only means something on issued invoices. Return null, not '': an empty string
    // renders differently on the server and the client and causes a hydration mismatch.
    cell: ({ row }) => row.original.status === 'Issued' ? npr(row.original.due) : null,
    meta: { class: { th: 'w-40 text-right', td: 'text-right tabular-nums' } }
  },
  { id: 'actions', header: () => h('span', { class: 'sr-only' }, 'Actions'), meta: { class: { th: 'w-16' } } }
]

function rowActions(row: Row): DropdownMenuItem[][] {
  return [[
    { label: 'Open', icon: 'i-lucide-file-text', to: `/examples/invoices/${row.id}` },
    { label: 'Duplicate', icon: 'i-lucide-copy', to: `/examples/invoices/new?from=${row.id}` },
    ...(row.status === 'Issued' && row.due > 0
      ? [{ label: 'Record payment', icon: 'i-lucide-banknote', to: `/examples/invoices/${row.id}?action=record-payment` }]
      : [])
  ]]
}

const searchInput = useTemplateRef('searchInput')

const singleKeys = useSingleKeyShortcuts()
singleKeys.define({
  'c': () => navigateTo('/examples/invoices/new'),
  '/': () => searchInput.value?.inputRef?.focus()
})

// The same action in the ⌘K menu, for when single-key shortcuts are off.
// Wait for the menu to close, since it puts focus back where it was.
definePageCommands('Invoices', () => [{
  label: 'Search invoices',
  icon: 'i-lucide-search',
  kbds: singleKeys.kbds(['/']),
  onSelect: () => setTimeout(() => searchInput.value?.inputRef?.focus(), 250)
}])
</script>

<template>
  <UDashboardPanel
    id="invoices"
    role="main"
    :ui="{ body: 'pt-0 sm:pt-0' }"
  >
    <template #header>
      <UDashboardNavbar
        title="Invoices"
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
              <span class="text-dimmed tabular-nums">{{ item.count }}</span>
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
              <span class="text-dimmed tabular-nums">{{ item.count }}</span>
            </template>
          </USelect>
        </template>
        <template #right>
          <UTooltip
            text="Create invoice"
            :kbds="singleKeys.kbds(['C'])"
          >
            <!-- Small screens: icon only -->
            <UButton
              to="/examples/invoices/new"
              icon="i-lucide-plus"
              aria-label="Create invoice"
            >
              <span class="hidden md:inline">Create invoice</span>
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
            placeholder="Search by invoice number or party"
            aria-label="Search invoices"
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
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UTable
        v-model:sorting="sorting"
        :data="filtered"
        :columns="columns"
        class="shrink-0"
      >
        <template #id-cell="{ row }">
          <ULink
            :to="`/examples/invoices/${row.original.id}`"
            raw
            class="font-medium text-primary hover:underline"
          >
            {{ row.original.id }}
          </ULink>
        </template>

        <template #partyName-cell="{ row }">
          <span class="font-medium text-highlighted">{{ row.original.partyName }}</span>
        </template>

        <!-- Same quiet treatment as payment status in the orders list: a dot and plain text. -->
        <template #state-cell="{ row }">
          <span class="inline-flex items-center gap-2">
            <UChip
              standalone
              inset
              :color="invoiceStateColors[row.original.state]"
              :ui="invoiceStateColors[row.original.state] === 'neutral' ? { base: 'bg-(--ui-text-dimmed)' } : undefined"
            />
            {{ row.original.state }}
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

        <template #empty>
          <UEmpty
            v-if="debouncedSearch"
            icon="i-lucide-search-x"
            title="No invoices match your search"
            description="Try a different invoice number or party name."
            :actions="[{ label: 'Clear search', color: 'neutral', variant: 'outline', onClick: () => { search = '' } }]"
          />
          <UEmpty
            v-else
            icon="i-lucide-file-text"
            :title="currentView.emptyTitle"
            :description="currentView.emptyDescription"
          >
            <template #actions>
              <UButton
                to="/examples/invoices/new"
                icon="i-lucide-plus"
                label="Create invoice"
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

      <p
        role="status"
        class="sr-only"
      >
        {{ resultStatus }}
      </p>
      <p
        v-if="filtered.length"
        aria-hidden="true"
        class="text-sm text-muted"
      >
        {{ pluralize(filtered.length, 'invoice', 'invoices') }}
      </p>
    </template>
  </UDashboardPanel>
</template>
