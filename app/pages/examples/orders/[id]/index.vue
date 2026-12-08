<script setup lang="ts">
import type { DropdownMenuItem, TimelineItem } from '@nuxt/ui'
import { orderStatuses, orderStatusMeta, paymentMethods, paymentStatuses, paymentStatusColors, setOrderStatus, type OrderStatus, type PaymentStatus } from '~/composables/useExampleOrders'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const toast = useToast()
const undoToast = useUndoToast()
const { orders, remove } = useExampleOrders()
const { money } = useExampleCurrency()

const id = route.params.id as string
const order = computed(() => orders.value.find(o => o.id === id))
if (!order.value) {
  throw createError({ statusCode: 404, statusMessage: `Order ${id} not found`, fatal: true })
}

usePageSeo({
  title: `${id} example`,
  description: 'Order detail with inline status changes, delete with undo, previous and next navigation, and a dated fulfillment timeline.'
})

// Previous and next (J and K) walk the list this order was opened from, with its search,
// filters and sort. Opened any other way, they walk all orders, newest first.
const listContext = useOrderListContext()
const listIds = computed(() => listContext.value.ids.includes(id) ? listContext.value.ids : orders.value.map(o => o.id))
const index = computed(() => listIds.value.indexOf(id))
const previous = computed(() => orders.value.find(o => o.id === listIds.value[index.value - 1]))
const next = computed(() => orders.value.find(o => o.id === listIds.value[index.value + 1]))

// Properties change immediately with a plain toast. No Undo: setting it back is one click in the same select.
function setProperty<K extends 'status' | 'paymentStatus'>(key: K, value: OrderStatus | PaymentStatus) {
  const current = order.value
  if (!current || current[key] === value) return
  // A status change also records the day, for the timeline.
  if (key === 'status') setOrderStatus(current, value as OrderStatus)
  else current[key] = value as typeof current[K]
  toast.add({
    title: `${key === 'status' ? 'Status' : 'Payment'} changed to ${value}`,
    icon: 'i-lucide-check'
  })
}

const status = computed({
  get: () => order.value!.status,
  set: value => setProperty('status', value)
})
const paymentStatus = computed({
  get: () => order.value!.paymentStatus,
  set: value => setProperty('paymentStatus', value)
})

const statusItems = orderStatuses.map(s => ({ label: s, value: s, icon: orderStatusMeta[s].icon }))
const paymentMethod = computed(() => paymentMethods.find(m => m.value === order.value?.paymentMethod)?.label)

// Fulfillment steps up to the current status. A canceled order stops after "Placed".
// Each step says its state in words, not only by color (WCAG 1.4.1), with the day it was reached.
// A step skipped over, such as Pending straight to Delivered, has no date of its own.
const timeline = computed<TimelineItem[]>(() => {
  const o = order.value!
  const dateOf = (s: OrderStatus) => o.statusDates?.[s] && formatDate(o.statusDates[s])
  if (o.status === 'Canceled') {
    return [
      { title: 'Order placed', date: formatDate(o.date), description: 'Done', icon: 'i-lucide-shopping-cart' },
      { title: 'Canceled', date: dateOf('Canceled'), description: o.paymentStatus === 'Refunded' ? 'Payment refunded to the customer.' : undefined, icon: orderStatusMeta.Canceled.icon }
    ]
  }
  const step = timelineStep.value
  // The current step, unless it is the last one: a delivered order is done.
  const state = (i: number) => i < step || (i === step && o.status === 'Delivered') ? 'Done' : i === step ? 'Current' : 'Not yet'
  return [
    { title: 'Order placed', date: formatDate(o.date), description: state(0), icon: 'i-lucide-shopping-cart' },
    ...(['Processing', 'Shipped', 'Delivered'] as const).map((s, i) => ({ title: s, date: i + 1 <= step ? dateOf(s) : undefined, description: state(i + 1), icon: orderStatusMeta[s].icon }))
  ]
})
const timelineStep = computed(() => {
  const s = order.value!.status
  if (s === 'Canceled') return 1
  return Math.max(0, ['Pending', 'Processing', 'Shipped', 'Delivered'].indexOf(s))
})
// Reached steps keep the plain circle and only color the icon, so the timeline doesn't compete for attention.
// The colored line between steps still shows progress.
const doneIndicator = {
  primary: 'group-data-[state=completed]:bg-elevated group-data-[state=active]:bg-elevated group-data-[state=completed]:text-primary group-data-[state=active]:text-primary',
  neutral: 'group-data-[state=completed]:bg-elevated group-data-[state=active]:bg-elevated group-data-[state=completed]:text-highlighted group-data-[state=active]:text-highlighted'
}

async function copy(text: string, label: string) {
  await navigator.clipboard.writeText(text)
  toast.add({ id: 'copied', title: `${label} copied`, icon: 'i-lucide-copy' })
}

// Delete applies immediately, returns to the list, and offers Undo.
function deleteOrder() {
  const undo = remove(id)
  undoToast.add({ title: `${id} deleted`, icon: 'i-lucide-trash-2' }, undo)
  navigateTo(listContext.value.path)
}

const moreActions: DropdownMenuItem[][] = [
  // Phones have no room for the Edit button in the top bar, so it is here instead.
  [{ label: 'Edit', icon: 'i-lucide-pencil', to: `/examples/orders/${id}/edit`, class: 'sm:hidden' }, { label: 'Copy order ID', icon: 'i-lucide-copy', onSelect: () => copy(id, 'Order ID') }],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', kbds: ['meta', 'backspace'], onSelect: deleteOrder }]
]

const singleKeys = useSingleKeyShortcuts()
singleKeys.define({
  e: () => navigateTo(`/examples/orders/${id}/edit`),
  j: () => next.value && navigateTo(`/examples/orders/${next.value.id}`),
  k: () => previous.value && navigateTo(`/examples/orders/${previous.value.id}`)
})

// The same actions in the ⌘K menu, for when single-key shortcuts are off.
definePageCommands(id, () => [
  { label: `Edit ${id}`, icon: 'i-lucide-pencil', kbds: singleKeys.kbds(['E']), to: `/examples/orders/${id}/edit` },
  ...(next.value ? [{ label: 'Next order', suffix: next.value.id, icon: 'i-lucide-chevron-down', kbds: singleKeys.kbds(['J']), to: `/examples/orders/${next.value.id}` }] : []),
  ...(previous.value ? [{ label: 'Previous order', suffix: previous.value.id, icon: 'i-lucide-chevron-up', kbds: singleKeys.kbds(['K']), to: `/examples/orders/${previous.value.id}` }] : [])
])
defineShortcuts({ meta_backspace: deleteOrder })
</script>

<template>
  <UDashboardPanel
    id="order-detail"
    role="main"
  >
    <template #header>
      <!-- The breadcrumb is navigation, so the title is a plain div. The page's h1 is in the body. -->
      <UDashboardNavbar :as="{ title: 'div' }">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #title>
          <UBreadcrumb :items="[{ label: 'Orders', to: listContext.path }, { label: id }]" />
        </template>
        <!-- Status right after the title, so it shows on arrival. -->
        <template #trailing>
          <UBadge
            v-if="order"
            :label="order.status"
            :icon="orderStatusMeta[order.status].icon"
            :color="orderStatusMeta[order.status].color"
            variant="outline"
            class="ms-1.5"
          />
        </template>
        <template #right>
          <!-- Phones hide previous and next, so the breadcrumb has room. The list is one tap away. -->
          <UTooltip
            text="Previous order"
            :kbds="singleKeys.kbds(['K'])"
          >
            <UButton
              icon="i-lucide-chevron-up"
              aria-label="Previous order"
              color="neutral"
              variant="ghost"
              class="max-sm:hidden"
              :to="previous ? `/examples/orders/${previous.id}` : undefined"
              :disabled="!previous"
            />
          </UTooltip>
          <UTooltip
            text="Next order"
            :kbds="singleKeys.kbds(['J'])"
          >
            <UButton
              icon="i-lucide-chevron-down"
              aria-label="Next order"
              color="neutral"
              variant="ghost"
              class="max-sm:hidden"
              :to="next ? `/examples/orders/${next.id}` : undefined"
              :disabled="!next"
            />
          </UTooltip>
          <UTooltip
            text="Edit order"
            :kbds="singleKeys.kbds(['E'])"
          >
            <!-- Tablets: icon only. Phones: in the "…" menu, so the breadcrumb and status fit. -->
            <UButton
              :to="`/examples/orders/${id}/edit`"
              icon="i-lucide-pencil"
              aria-label="Edit order"
              color="neutral"
              variant="outline"
              class="max-sm:hidden"
            >
              <span class="hidden md:inline">Edit</span>
            </UButton>
          </UTooltip>
          <UDropdownMenu
            :items="moreActions"
            :content="{ align: 'end' }"
          >
            <UButton
              icon="i-lucide-ellipsis"
              aria-label="More actions"
              color="neutral"
              variant="ghost"
            />
          </UDropdownMenu>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div
        v-if="order"
        class="grid lg:grid-cols-[minmax(0,1fr)_18rem] gap-8 w-full max-w-5xl"
      >
        <div class="space-y-8 min-w-0">
          <div>
            <!-- The top bar already shows the order number, so the heading is for screen readers only. -->
            <h1 class="sr-only">
              Order {{ order.id }}
            </h1>
            <p class="text-sm text-muted">
              Placed by {{ order.customer }} on {{ formatDate(order.date) }}
            </p>
          </div>

          <section aria-labelledby="summary-heading">
            <h2
              id="summary-heading"
              class="text-sm font-medium text-highlighted mb-3"
            >
              Summary
            </h2>
            <dl class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt class="text-muted">
                  Total
                </dt>
                <dd class="mt-1 text-lg font-semibold tabular-nums text-highlighted">
                  {{ money(order.total) }}
                </dd>
              </div>
              <div>
                <dt class="text-muted">
                  Payment method
                </dt>
                <dd class="mt-1">
                  {{ paymentMethod }}
                </dd>
              </div>
              <div>
                <dt class="text-muted">
                  Placed on
                </dt>
                <dd class="mt-1">
                  {{ formatDate(order.date) }}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="notes-heading">
            <h2
              id="notes-heading"
              class="text-sm font-medium text-highlighted mb-3"
            >
              Notes
            </h2>
            <p
              v-if="order.notes"
              class="text-sm whitespace-pre-line"
            >
              {{ order.notes }}
            </p>
            <p
              v-else
              class="text-sm text-muted"
            >
              No notes.
              <ULink
                :to="`/examples/orders/${id}/edit`"
                class="text-link underline"
              >
                Add a note
              </ULink>
            </p>
          </section>

          <section aria-labelledby="fulfillment-heading">
            <h2
              id="fulfillment-heading"
              class="text-sm font-medium text-highlighted mb-3"
            >
              Fulfillment
            </h2>
            <UTimeline
              :items="timeline"
              :default-value="timelineStep"
              :color="order.status === 'Canceled' ? 'neutral' : 'primary'"
              :ui="{ indicator: order.status === 'Canceled' ? doneIndicator.neutral : doneIndicator.primary }"
              size="xs"
            />
          </section>
        </div>

        <aside
          aria-label="Properties"
          class="space-y-6 lg:border-l lg:border-default lg:ps-6"
        >
          <div class="space-y-4">
            <UFormField label="Status">
              <USelect
                v-model="status"
                :items="statusItems"
                :icon="orderStatusMeta[status].icon"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Payment">
              <USelect
                v-model="paymentStatus"
                :items="[...paymentStatuses]"
                class="w-full"
              >
                <template #leading>
                  <UChip
                    standalone
                    inset
                    :color="paymentStatusColors[paymentStatus]"
                    :ui="paymentStatus === 'Refunded' ? { base: 'bg-(--ui-text-dimmed)' } : undefined"
                  />
                </template>
              </USelect>
            </UFormField>
          </div>

          <USeparator />

          <div>
            <h2 class="text-sm font-medium text-highlighted mb-3">
              Customer
            </h2>
            <UUser
              :name="order.customer"
              :description="order.email"
              :avatar="{ alt: order.customer }"
              :ui="{ description: 'break-all' }"
            />
            <div class="mt-3 flex gap-2">
              <UButton
                :to="`mailto:${order.email}`"
                icon="i-lucide-mail"
                label="Email"
                color="neutral"
                variant="outline"
                size="sm"
              />
              <UButton
                icon="i-lucide-copy"
                label="Copy email"
                color="neutral"
                variant="ghost"
                size="sm"
                @click="copy(order.email, 'Email')"
              />
            </div>
          </div>
        </aside>
      </div>
    </template>
  </UDashboardPanel>
</template>
